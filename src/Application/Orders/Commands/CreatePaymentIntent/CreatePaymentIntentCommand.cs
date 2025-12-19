using System.Globalization;
using HerrBiggie.Application.Common.Exceptions;
using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Common.Interfaces.Payments;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreatePaymentIntent;

public record CreatePaymentIntentCommand(int OrderId) : IRequest<PaymentIntentDto>;

public class CreatePaymentIntentCommandHandler :
    IRequestHandler<CreatePaymentIntentCommand, PaymentIntentDto>
{
    private const string CardPaymentFallbackFailureCode = "card_payment_fallback_to_cash";
    private const string CashFallbackMessage =
        "Kartenzahlung ist aktuell nicht möglich. Wir haben deine Bestellung auf Barzahlung umgestellt.";

    private readonly ILogger<CreatePaymentIntentCommandHandler> _logger;
    private readonly IApplicationDbContext _context;
    private readonly IPaymentProvider _paymentProvider;
    private readonly IPaymentConfiguration _paymentConfiguration;
    private readonly IUser _currentUser;

    public CreatePaymentIntentCommandHandler(
        IApplicationDbContext context,
        IPaymentProvider paymentProvider,
        IPaymentConfiguration paymentConfiguration,
        ILogger<CreatePaymentIntentCommandHandler> logger,
        IUser currentUser)
    {
        _context = context;
        _paymentProvider = paymentProvider;
        _paymentConfiguration = paymentConfiguration;
        _logger = logger;
        _currentUser = currentUser;
    }

    public async Task<PaymentIntentDto> Handle(
        CreatePaymentIntentCommand request,
        CancellationToken cancellationToken)
    {
        var sessionId = ValidateCurrentUserSession();

        _logger.LogInformation(
            "Creating payment intent for order {OrderId} and session {SessionId}",
            request.OrderId, sessionId);

        var order = await GetOrderWithIncludesAsync(
            request.OrderId,
            cancellationToken);

        ValidateOrderOwnership(
            order,
            sessionId);

        await ValidateAndPrepareOrder(
            order,
            cancellationToken);

        if (IsOrderAlreadyPaid(order))
        {
            return CreatePaymentIntentDtoFromExistingPayment(order);
        }

        ValidateProductAvailability(order);

        await RecalculateAndUpdateOrderTotal(order, cancellationToken);

        var paymentIntentResult = await CreateOrUpdatePaymentIntent(order, cancellationToken);

        if (paymentIntentResult == null)
        {
            return await HandlePaymentIntentFailureAsync(order, new Exception("Payment intent creation failed"), cancellationToken);
        }

        await UpdateOrderWithPaymentIntent(
            order,
            paymentIntentResult,
            cancellationToken);

        _logger.LogInformation(
            "Payment intent {PaymentIntentId} created/updated for order {OrderId} with status {Status}",
            paymentIntentResult.PaymentIntentId,
            order.Id,
            paymentIntentResult.Status);

        return CreatePaymentIntentDto(order, paymentIntentResult);
    }

    private string ValidateCurrentUserSession()
    {
        return _currentUser.SessionId ??
            throw new InvalidOperationException("Current user session ID is null.");
    }

    private async Task<Order> GetOrderWithIncludesAsync(
        int orderId,
        CancellationToken cancellationToken)
    {
        return await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Voucher)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .ThenInclude(p => p.Category)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
            .Include(o => o.Payment)
            .SingleOrDefaultAsync(o => o.Id == orderId, cancellationToken) ??
            throw new NotFoundException(
                nameof(orderId),
                orderId.ToString());
    }

    private void ValidateOrderOwnership(
        Order order,
        string sessionId)
    {
        Guard.Against.Null(order.Customer.SessionId);
        Guard.Against.NullOrWhiteSpace(sessionId);

        if (!string.Equals(
            order.Customer.SessionId,
            sessionId, StringComparison.Ordinal))
        {
            _logger.LogWarning(
                "Session {SessionId} attempted to create payment intent for order {OrderId} owned by {OwnerSession}",
                sessionId,
                order.Id,
                order.Customer.SessionId);

            throw new ForbiddenAccessException();
        }
    }

    private async Task ValidateAndPrepareOrder(
        Order order,
        CancellationToken cancellationToken)
    {
        Guard.Against.Null(order);

        var hasFallbackToCash = HasFallbackToCash(order);

        if (order.Payment.PaymentMethod != PaymentMethod.Card &&
            !hasFallbackToCash)
        {
            throw new InvalidOperationException(
                "Payment intents can only be created for card payments.");
        }

        if (hasFallbackToCash)
        {
            _logger.LogInformation(
                "Re-enabling card payment for order {OrderId} after fallback to cash.",
                order.Id);

            order.SetPaymentMethod(PaymentMethod.Card);

            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    private static bool HasFallbackToCash(Order order)
    {
        return order.Payment.PaymentMethod == PaymentMethod.Cash &&
               string.Equals(
                   order.Payment.FailureCode,
                   CardPaymentFallbackFailureCode,
                   StringComparison.Ordinal);
    }

    private static bool IsOrderAlreadyPaid(Order order)
    {
        return order.Payment.PaymentStatus == PaymentStatus.Succeeded &&
               !string.IsNullOrWhiteSpace(order.Payment.PaymentIntentId);
    }

    private PaymentIntentDto CreatePaymentIntentDtoFromExistingPayment(Order order)
    {
        _logger.LogInformation(
            "Order {OrderId} is already paid. Returning existing payment intent {PaymentIntentId}.",
            order.Id,
            order.Payment.PaymentIntentId);

        return new PaymentIntentDto(
            order.Payment.PaymentIntentId!,
            order.Payment.PaymentStatus,
            null,
            false,
            order.Payment.PaymentProvider ?? _paymentProvider.Name,
            order.Payment.FailureCode,
            order.Payment.FailureMessage);
    }

    private static void ValidateProductAvailability(Order order)
    {
        var unavailableProducts = order.OrderItems
            .Where(item => !item.Product.IsAvailable)
            .Select(item => item.Product.Name)
            .ToList();

        if (unavailableProducts.Count > 0)
        {
            throw new InvalidOperationException(
                $"Products are currently unavailable: {string.Join(", ", unavailableProducts)}");
        }
    }

    private async Task RecalculateAndUpdateOrderTotal(
        Order order,
        CancellationToken cancellationToken)
    {
        var recalculatedTotal = CalculateOrderTotal(order);

        if (recalculatedTotal <= 0)
        {
            throw new InvalidOperationException(
                "The order total must be greater than zero to create a payment intent.");
        }

        var currentTotal = Math.Round(order.TotalPrice, 2, MidpointRounding.AwayFromZero);

        if (currentTotal != recalculatedTotal)
        {
            _logger.LogWarning(
                "Order {OrderId} total adjusted from {OldTotal} to {NewTotal} during payment intent creation.",
                order.Id,
                order.TotalPrice,
                recalculatedTotal);

            order.TotalPrice = recalculatedTotal;

            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    private static decimal CalculateOrderTotal(Order order)
    {
        var subtotal = order.OrderItems.Sum(oi => oi.CalculateFinalPrice() * oi.Quantity);

        if (order.Voucher != null)
        {
            var discount = subtotal * order.Voucher.DiscountPercentage / 100m;
            subtotal -= discount;
        }

        return Math.Round(subtotal, 2, MidpointRounding.AwayFromZero);
    }

    private async Task<PaymentIntentResult?> CreateOrUpdatePaymentIntent(
        Order order,
        CancellationToken cancellationToken)
    {
        var metadata = CreatePaymentMetadata(order);

        var paymentRequest = new PaymentIntentRequest(
            order.Id,
            order.TotalPrice,
            _paymentConfiguration.Currency,
            $"Bestellung #{order.Id}",
            order.Customer.SessionId ?? string.Empty,
            order.Payment.PaymentIntentId,
            metadata);

        try
        {
            return await _paymentProvider.CreateOrUpdatePaymentIntentAsync(
                paymentRequest,
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex,
                "Failed to create payment intent for order {OrderId}",
                order.Id);

            return null;
        }
    }

    private static Dictionary<string, string> CreatePaymentMetadata(Order order)
    {
        var metadata = new Dictionary<string, string>
        {
            ["orderId"] = order.Id.ToString(CultureInfo.InvariantCulture),
            ["customerId"] = order.CustomerId.ToString(CultureInfo.InvariantCulture)
        };

        if (!string.IsNullOrWhiteSpace(order.Customer.SessionId))
        {
            metadata["sessionId"] = order.Customer.SessionId;
        }

        if (order.VoucherId.HasValue)
        {
            metadata["voucherId"] = order.VoucherId.Value.ToString(CultureInfo.InvariantCulture);
        }

        return metadata;
    }

    private async Task UpdateOrderWithPaymentIntent(Order order, PaymentIntentResult paymentIntentResult, CancellationToken cancellationToken)
    {
        order.SetPaymentIntent(
            paymentIntentResult.Provider,
            paymentIntentResult.PaymentIntentId);

        order.UpdatePaymentStatus(
            paymentIntentResult.Status,
            failureCode: paymentIntentResult.FailureCode,
            failureMessage: paymentIntentResult.FailureMessage);

        await _context.SaveChangesAsync(cancellationToken);
    }

    private static PaymentIntentDto CreatePaymentIntentDto(Order order, PaymentIntentResult paymentIntentResult)
    {
        return new PaymentIntentDto(
            paymentIntentResult.PaymentIntentId,
            order.Payment.PaymentStatus,
            paymentIntentResult.ClientSecret,
            paymentIntentResult.RequiresAction,
            paymentIntentResult.Provider,
            order.Payment.FailureCode,
            order.Payment.FailureMessage);
    }

    private async Task<PaymentIntentDto> HandlePaymentIntentFailureAsync(
        Order order,
        Exception exception,
        CancellationToken cancellationToken)
    {
        _logger.LogError(exception,
            "Failed to create payment intent for order {OrderId}. Falling back to cash payment mode.",
            order.Id);

        order.SetPaymentMethod(PaymentMethod.Cash);
        order.UpdatePaymentStatus(
            PaymentStatus.Failed,
            failureCode: CardPaymentFallbackFailureCode,
            failureMessage: CashFallbackMessage);

        await _context.SaveChangesAsync(cancellationToken);

        return new PaymentIntentDto(
            order.Payment.PaymentIntentId ?? string.Empty,
            order.Payment.PaymentStatus,
            null,
            false,
            _paymentProvider.Name,
            order.Payment.FailureCode,
            order.Payment.FailureMessage);
    }
}
