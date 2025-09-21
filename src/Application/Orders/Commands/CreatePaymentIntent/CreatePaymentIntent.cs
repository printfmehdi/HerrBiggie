using System.Globalization;
using HerrBiggie.Application.Common.Exceptions;
using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Common.Interfaces.Payments;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreatePaymentIntent;

public record CreatePaymentIntentCommand(int OrderId) : IRequest<PaymentIntentDto>
{
    public string? SessionId { get; set; }
}

public class CreatePaymentIntentCommandHandler : IRequestHandler<CreatePaymentIntentCommand, PaymentIntentDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IPaymentProvider _paymentProvider;
    private readonly IPaymentConfiguration _paymentConfiguration;
    private readonly ILogger<CreatePaymentIntentCommandHandler> _logger;

    public CreatePaymentIntentCommandHandler(
        IApplicationDbContext context,
        IPaymentProvider paymentProvider,
        IPaymentConfiguration paymentConfiguration,
        ILogger<CreatePaymentIntentCommandHandler> logger)
    {
        _context = context;
        _paymentProvider = paymentProvider;
        _paymentConfiguration = paymentConfiguration;
        _logger = logger;
    }

    public async Task<PaymentIntentDto> Handle(
        CreatePaymentIntentCommand request,
        CancellationToken cancellationToken)
    {
        Guard.Against.NullOrWhiteSpace(request.SessionId, nameof(request.SessionId));

        _logger.LogInformation("Creating payment intent for order {OrderId} and session {SessionId}", request.OrderId, request.SessionId);

        var order = await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Voucher)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
            .Include(o => o.Payment)
            .SingleOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        Guard.Against.NotFound(request.OrderId, order);

        if (!string.Equals(order!.Customer.SessionId, request.SessionId, StringComparison.Ordinal))
        {
            _logger.LogWarning("Session {SessionId} attempted to create payment intent for order {OrderId} owned by {OwnerSession}",
                request.SessionId,
                request.OrderId,
                order.Customer.SessionId);

            throw new ForbiddenAccessException();
        }

        if (order.Payment.PaymentMethod != PaymentMethod.Card)
        {
            throw new InvalidOperationException("Payment intents can only be created for card payments.");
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

        var paymentIntentResult = await _paymentProvider.CreateOrUpdatePaymentIntentAsync(
            new PaymentIntentRequest(
                order.Id,
                order.TotalPrice,
                _paymentConfiguration.Currency,
                $"Herr Biggie Bestellung #{order.Id}",
                order.Customer.SessionId ?? string.Empty,
                order.Payment.PaymentIntentId,
                metadata),
            cancellationToken);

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
}
