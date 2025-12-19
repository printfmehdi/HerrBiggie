using HerrBiggie.Application.Common.Interfaces.Payments;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Infrastructure.Payments.Options;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Stripe;

namespace HerrBiggie.Infrastructure.Payments;

public class StripePaymentProvider : IPaymentProvider
{
    private const string ProviderName = "Stripe";
    private const long AmountMultiplier = 100L;

    // Stripe next action types that require user action
    private static readonly HashSet<string> ActionRequiredTypes =
    [
        "use_stripe_sdk",
        "redirect_to_url"
    ];

    // Known Stripe webhook event types for payment intents
    private static readonly Dictionary<string, PaymentStatus> WebhookEventStatusMap = new()
    {
        [Events.PaymentIntentPaymentFailed] = PaymentStatus.Failed,
        [Events.PaymentIntentRequiresAction] = PaymentStatus.RequiresAction,
        [Events.PaymentIntentProcessing] = PaymentStatus.Processing,
        [Events.PaymentIntentCanceled] = PaymentStatus.Canceled,
        [Events.PaymentIntentSucceeded] = PaymentStatus.Succeeded
    };

    private readonly ILogger<StripePaymentProvider> _logger;
    private readonly StripeOptions _options;
    private PaymentIntentService? _paymentIntentService;

    public StripePaymentProvider(
        IOptions<PaymentOptions> options,
        ILogger<StripePaymentProvider> logger)
    {
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        _options = options?.Value?.Stripe ?? throw new ArgumentException("Stripe options are not configured.", nameof(options));
    }

    public string Name => ProviderName;

    public async Task<PaymentIntentResult> CreateOrUpdatePaymentIntentAsync(
        PaymentIntentRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        _logger.LogDebug(
            "Creating or updating payment intent for order {OrderId}, amount {Amount} {Currency}",
            request.OrderId,
            request.Amount,
            request.Currency);

        var paymentIntentService = EnsurePaymentIntentService();
        PaymentIntent paymentIntent;

        try
        {
            paymentIntent = await GetOrCreatePaymentIntentAsync(
                paymentIntentService,
                request,
                cancellationToken);
        }
        catch (StripeException ex)
        {
            _logger.LogError(ex,
                "Stripe API error while creating/updating payment intent for order {OrderId}",
                request.OrderId);

            throw new InvalidOperationException(
                "Failed to create payment intent with payment provider.",
                ex);
        }

        var result = CreatePaymentIntentResult(paymentIntent);

        _logger.LogDebug(
            "Payment intent {PaymentIntentId} processed with status {Status}",
            result.PaymentIntentId,
            result.Status);

        return result;
    }

    public PaymentWebhookEvent ConstructEvent(string payload, string signatureHeader)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(payload);
        ArgumentException.ThrowIfNullOrWhiteSpace(signatureHeader);

        EnsureWebhookSecret();

        try
        {
            var stripeEvent = EventUtility.ConstructEvent(payload, signatureHeader, _options.WebhookSecret);
            return ProcessWebhookEvent(stripeEvent);
        }
        catch (StripeException ex)
        {
            _logger.LogError(ex, "Failed to construct Stripe webhook event");
            throw new InvalidOperationException("Invalid webhook signature or payload.", ex);
        }
    }

    private async Task<PaymentIntent> GetOrCreatePaymentIntentAsync(
        PaymentIntentService service,
        PaymentIntentRequest request,
        CancellationToken cancellationToken)
    {
        return !string.IsNullOrWhiteSpace(request.ExistingPaymentIntentId)
            ? await UpdateExistingPaymentIntentAsync(
                service,
                request,
                cancellationToken)
            : await CreateNewPaymentIntentAsync(
                service,
                request,
                cancellationToken);
    }

    private async Task<PaymentIntent> UpdateExistingPaymentIntentAsync(
        PaymentIntentService service,
        PaymentIntentRequest request,
        CancellationToken cancellationToken)
    {
        var existingPaymentIntent = await service.GetAsync(
            request.ExistingPaymentIntentId,
            cancellationToken: cancellationToken);

        var expectedAmount = ToStripeAmount(request.Amount);

        if (RequiresUpdate(existingPaymentIntent, expectedAmount, request.Currency))
        {
            var updateOptions = CreateUpdateOptions(request, expectedAmount);

            _logger.LogDebug(
                "Updating payment intent {PaymentIntentId} with new amount {Amount} or currency {Currency}",
                existingPaymentIntent.Id,
                expectedAmount,
                request.Currency);

            return await service.UpdateAsync(
                existingPaymentIntent.Id,
                updateOptions,
                cancellationToken: cancellationToken);
        }

        return existingPaymentIntent;
    }

    private async Task<PaymentIntent> CreateNewPaymentIntentAsync(
        PaymentIntentService service,
        PaymentIntentRequest request,
        CancellationToken cancellationToken)
    {
        var createOptions = CreatePaymentIntentOptions(request);

        _logger.LogDebug(
            "Creating new payment intent for amount {Amount} {Currency}",
            request.Amount,
            request.Currency);

        return await service.CreateAsync(
            createOptions,
            cancellationToken: cancellationToken);
    }

    private static bool RequiresUpdate(PaymentIntent paymentIntent, long expectedAmount, string currency)
    {
        return paymentIntent.Amount != expectedAmount ||
               !string.Equals(paymentIntent.Currency, currency, StringComparison.OrdinalIgnoreCase);
    }

    private static PaymentIntentUpdateOptions CreateUpdateOptions(PaymentIntentRequest request, long amount)
    {
        var updateOptions = new PaymentIntentUpdateOptions
        {
            Amount = amount,
            Currency = request.Currency,
        };

        if (request.Metadata is { Count: > 0 })
        {
            updateOptions.Metadata = request.Metadata.ToDictionary(kv => kv.Key, kv => kv.Value);
        }

        return updateOptions;
    }

    private static PaymentIntentCreateOptions CreatePaymentIntentOptions(PaymentIntentRequest request)
    {
        return new PaymentIntentCreateOptions
        {
            Amount = ToStripeAmount(request.Amount),
            Currency = request.Currency,
            Description = request.Description,
            AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions
            {
                Enabled = true
            },
            Metadata = request.Metadata?.ToDictionary(kv => kv.Key, kv => kv.Value)
        };
    }

    private PaymentIntentResult CreatePaymentIntentResult(PaymentIntent paymentIntent)
    {
        var status = MapStatus(paymentIntent.Status);
        var requiresAction = DetermineIfActionRequired(paymentIntent, status);

        return new PaymentIntentResult(
            paymentIntent.Id,
            status,
            paymentIntent.ClientSecret,
            requiresAction,
            Name,
            paymentIntent.LastPaymentError?.Code,
            paymentIntent.LastPaymentError?.Message);
    }

    private static bool DetermineIfActionRequired(PaymentIntent paymentIntent, PaymentStatus status)
    {
        if (status == PaymentStatus.RequiresAction)
        {
            return true;
        }

        var nextActionType = paymentIntent.NextAction?.Type;
        return !string.IsNullOrEmpty(nextActionType) &&
               ActionRequiredTypes.Contains(nextActionType);
    }

    private PaymentWebhookEvent ProcessWebhookEvent(Event stripeEvent)
    {
        if (stripeEvent.Data.Object is not PaymentIntent paymentIntent)
        {
            var objectType = stripeEvent.Data.Object?.Object ?? "unknown";
            _logger.LogWarning("Received unsupported Stripe webhook object type: {ObjectType}", objectType);

            throw new InvalidOperationException(
                $"Received unsupported Stripe webhook object '{objectType}'.");
        }

        var metadata = ExtractMetadata(paymentIntent);
        var orderId = ExtractOrderId(metadata);
        var status = DetermineWebhookEventStatus(stripeEvent, paymentIntent);

        _logger.LogDebug(
            "Processing webhook event {EventType} for payment intent {PaymentIntentId}",
            stripeEvent.Type,
            paymentIntent.Id);

        return new PaymentWebhookEvent(
            Name,
            stripeEvent.Id,
            stripeEvent.Type,
            paymentIntent.Id,
            status,
            orderId,
            DateTimeOffset.UtcNow,
            metadata,
            paymentIntent.LastPaymentError?.Code,
            paymentIntent.LastPaymentError?.Message);
    }

    private static Dictionary<string, string> ExtractMetadata(PaymentIntent paymentIntent)
    {
        return paymentIntent.Metadata != null
            ? new Dictionary<string, string>(paymentIntent.Metadata)
            : [];
    }

    private static int? ExtractOrderId(Dictionary<string, string> metadata)
    {
        if (metadata.TryGetValue("orderId", out var orderIdValue) &&
            int.TryParse(orderIdValue, out var parsedOrderId))
        {
            return parsedOrderId;
        }

        return null;
    }

    private static PaymentStatus DetermineWebhookEventStatus(Event stripeEvent, PaymentIntent paymentIntent)
    {
        // First check if we have a specific mapping for this webhook event type
        if (WebhookEventStatusMap.TryGetValue(stripeEvent.Type, out var eventStatus))
        {
            return eventStatus;
        }

        // Fall back to mapping the payment intent status
        return MapStatus(paymentIntent.Status);
    }

    private PaymentIntentService EnsurePaymentIntentService()
    {
        if (_paymentIntentService is not null)
        {
            return _paymentIntentService;
        }

        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogError("Stripe API key is not configured");
            throw new InvalidOperationException("Stripe API key is not configured.");
        }

        _paymentIntentService = new PaymentIntentService(new StripeClient(_options.ApiKey));

        _logger.LogDebug("Initialized Stripe PaymentIntentService");
        return _paymentIntentService;
    }

    private void EnsureWebhookSecret()
    {
        if (string.IsNullOrWhiteSpace(_options.WebhookSecret))
        {
            _logger.LogError("Stripe webhook secret is not configured");
            throw new InvalidOperationException("Stripe webhook secret is not configured.");
        }
    }

    private static PaymentStatus MapStatus(string status) => status switch
    {
        "requires_payment_method" => PaymentStatus.Pending,
        "requires_confirmation" => PaymentStatus.Pending,
        "requires_action" => PaymentStatus.RequiresAction,
        "processing" => PaymentStatus.Processing,
        "requires_capture" => PaymentStatus.Processing,
        "canceled" => PaymentStatus.Canceled,
        "succeeded" => PaymentStatus.Succeeded,
        _ => PaymentStatus.Pending
    };

    private static long ToStripeAmount(decimal amount)
        => (long)Math.Round(amount * AmountMultiplier, MidpointRounding.AwayFromZero);
}
