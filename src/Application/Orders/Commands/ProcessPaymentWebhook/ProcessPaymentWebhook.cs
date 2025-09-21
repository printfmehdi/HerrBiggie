using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Common.Interfaces.Payments;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.ProcessPaymentWebhook;

public record ProcessPaymentWebhookCommand(
    string Provider,
    string Payload,
    string SignatureHeader) : IRequest<Unit>;

public class ProcessPaymentWebhookCommandHandler : IRequestHandler<ProcessPaymentWebhookCommand, Unit>
{
    private readonly IApplicationDbContext _context;
    private readonly IEnumerable<IPaymentProvider> _paymentProviders;
    private readonly ILogger<ProcessPaymentWebhookCommandHandler> _logger;

    public ProcessPaymentWebhookCommandHandler(
        IApplicationDbContext context,
        IEnumerable<IPaymentProvider> paymentProviders,
        ILogger<ProcessPaymentWebhookCommandHandler> logger)
    {
        _context = context;
        _paymentProviders = paymentProviders;
        _logger = logger;
    }

    public async Task<Unit> Handle(
        ProcessPaymentWebhookCommand request,
        CancellationToken cancellationToken)
    {
        var provider = _paymentProviders.FirstOrDefault(p =>
            string.Equals(p.Name, request.Provider, StringComparison.OrdinalIgnoreCase));

        if (provider is null)
        {
            _logger.LogWarning("Received webhook for unknown payment provider {Provider}", request.Provider);
            return Unit.Value;
        }

        PaymentWebhookEvent webhookEvent;

        try
        {
            webhookEvent = provider.ConstructEvent(request.Payload, request.SignatureHeader);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to validate webhook signature for provider {Provider}", provider.Name);
            throw;
        }

        if (webhookEvent.OrderId is null)
        {
            _logger.LogWarning("Webhook event {EventId} from provider {Provider} does not contain an order identifier.",
                webhookEvent.EventId,
                provider.Name);

            return Unit.Value;
        }

        var order = await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.Payment)
            .SingleOrDefaultAsync(o => o.Id == webhookEvent.OrderId, cancellationToken);

        if (order is null)
        {
            _logger.LogWarning("Webhook event {EventId} references unknown order {OrderId}", webhookEvent.EventId, webhookEvent.OrderId);
            return Unit.Value;
        }

        _logger.LogInformation("Processing webhook {EventType} for order {OrderId} with payment intent {PaymentIntentId}",
            webhookEvent.EventType,
            order.Id,
            webhookEvent.PaymentIntentId);

        order.SetPaymentIntent(provider.Name, webhookEvent.PaymentIntentId);

        order.UpdatePaymentStatus(
            webhookEvent.Status,
            webhookEvent.OccurredAt,
            webhookEvent.FailureCode,
            webhookEvent.FailureMessage);

        await _context.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}
