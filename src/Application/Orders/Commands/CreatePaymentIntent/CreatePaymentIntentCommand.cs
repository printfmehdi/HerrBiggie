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

public class CreatePaymentIntentCommandHandler : IRequestHandler<CreatePaymentIntentCommand, PaymentIntentDto>
{
    private const string CardPaymentFallbackFailureCode = "card_payment_fallback_to_cash";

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
        var sessionId = _currentUser.SessionId ??
            throw new InvalidOperationException("Current user session ID is null.");

        _logger.LogInformation("Creating payment intent for order {OrderId} and session {SessionId}", request.OrderId, sessionId);

        var order = await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Voucher)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .ThenInclude(p => p.Category)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
            .Include(o => o.Payment)
            .SingleOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        if (!string.Equals(order!.Customer.SessionId, sessionId, StringComparison.Ordinal))
        {
            _logger.LogWarning("Session {SessionId} attempted to create payment intent for order {OrderId} owned by {OwnerSession}",
                sessionId,
                request.OrderId,
                order.Customer.SessionId);

            throw new ForbiddenAccessException();
        }

        var hasFallbackToCash = order.Payment.PaymentMethod == PaymentMethod.Cash &&
            string.Equals(order.Payment.FailureCode, CardPaymentFallbackFailureCode, StringComparison.Ordinal);

        if (order.Payment.PaymentMethod != PaymentMethod.Card && !hasFallbackToCash)
        {
            throw new InvalidOperationException("Payment intents can only be created for card payments.");
        }

        if (hasFallbackToCash)
        {
            _logger.LogInformation("Re-enabling card payment for order {OrderId} after fallback to cash.", order.Id);
            order.SetPaymentMethod(PaymentMethod.Card);
        }

        if (order.Payment.PaymentStatus == PaymentStatus.Succeeded && !string.IsNullOrWhiteSpace(order.Payment.PaymentIntentId))
        {
            _logger.LogInformation("Order {OrderId} is already paid. Returning existing payment intent {PaymentIntentId}.",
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

        foreach (var item in order.OrderItems)
        {
            if (!item.Product.IsAvailable)
            {
                throw new InvalidOperationException($"Product '{item.Product.Name}' is currently unavailable.");
            }
        }

        var recalculatedTotal = order.OrderItems.Sum(oi => oi.CalculateFinalPrice() * oi.Quantity);

        if (order.Voucher != null)
        {
            var discount = recalculatedTotal * order.Voucher.DiscountPercentage / 100m;
            recalculatedTotal -= discount;
        }

        recalculatedTotal = Math.Round(recalculatedTotal, 2, MidpointRounding.AwayFromZero);

        if (recalculatedTotal <= 0)
        {
            throw new InvalidOperationException("The order total must be greater than zero to create a payment intent.");
        }

        if (Math.Round(order.TotalPrice, 2, MidpointRounding.AwayFromZero) != recalculatedTotal)
        {
            _logger.LogInformation("Order {OrderId} total adjusted from {OldTotal} to {NewTotal} during payment intent creation.",
                order.Id,
                order.TotalPrice,
                recalculatedTotal);

            order.TotalPrice = recalculatedTotal;
        }

        var metadata = new Dictionary<string, string>
        {
            ["orderId"] = order.Id.ToString(CultureInfo.InvariantCulture),
            ["customerId"] = order.CustomerId.ToString(CultureInfo.InvariantCulture)
        };

        if (!string.IsNullOrWhiteSpace(order.Customer.SessionId))
        {
            metadata["sessionId"] = order.Customer.SessionId!;
        }

        if (order.VoucherId.HasValue)
        {
            metadata["voucherId"] = order.VoucherId.Value.ToString(CultureInfo.InvariantCulture);
        }

        PaymentIntentResult paymentIntentResult;

        try
        {
            paymentIntentResult = await _paymentProvider.CreateOrUpdatePaymentIntentAsync(
                new PaymentIntentRequest(
                    order.Id,
                    order.TotalPrice,
                    _paymentConfiguration.Currency,
                    $"Bestellung #{order.Id}",
                    order.Customer.SessionId ?? string.Empty,
                    order.Payment.PaymentIntentId,
                    metadata),
                cancellationToken);
        }
        catch (Exception ex)
        {
            return await HandlePaymentIntentFailureAsync(order, ex, cancellationToken);
        }

        order.SetPaymentIntent(paymentIntentResult.Provider, paymentIntentResult.PaymentIntentId);

        order.UpdatePaymentStatus(
            paymentIntentResult.Status,
            failureCode: paymentIntentResult.FailureCode,
            failureMessage: paymentIntentResult.FailureMessage);

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Payment intent {PaymentIntentId} created/updated for order {OrderId} with status {Status}",
            paymentIntentResult.PaymentIntentId,
            order.Id,
            paymentIntentResult.Status);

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
            failureMessage: "Kartenzahlung ist aktuell nicht möglich. Wir haben deine Bestellung auf Barzahlung umgestellt.");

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
