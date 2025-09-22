using System;
using System.Collections.Generic;
using System.Linq;
using HerrBiggie.Application.Common.Interfaces.Payments;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Infrastructure.Payments.Options;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Stripe;

namespace HerrBiggie.Infrastructure.Payments;

public class StripePaymentProvider : IPaymentProvider
{
    private readonly ILogger<StripePaymentProvider> _logger;
    private readonly StripeOptions _options;
    private PaymentIntentService? _paymentIntentService;

    public StripePaymentProvider(
        IOptions<PaymentOptions> options,
        ILogger<StripePaymentProvider> logger)
    {
        _logger = logger;
        _options = options.Value.Stripe ?? new StripeOptions();

        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogWarning("Stripe API key is not configured. Card payments will fail until a key is provided.");
        }
    }

    public string Name => "Stripe";

    public async Task<PaymentIntentResult> CreateOrUpdatePaymentIntentAsync(
        PaymentIntentRequest request,
        CancellationToken cancellationToken)
    {
        var service = EnsurePaymentIntentService();

        PaymentIntent paymentIntent;

        if (!string.IsNullOrWhiteSpace(request.ExistingPaymentIntentId))
        {
            paymentIntent = await service.GetAsync(
                request.ExistingPaymentIntentId,
                cancellationToken: cancellationToken);

            var expectedAmount = ToStripeAmount(request.Amount);

            if (paymentIntent.Amount != expectedAmount ||
                !string.Equals(paymentIntent.Currency, request.Currency, StringComparison.OrdinalIgnoreCase))
            {
                var updateOptions = new PaymentIntentUpdateOptions
                {
                    Amount = expectedAmount,
                    Currency = request.Currency,
                };

                if (request.Metadata is { Count: > 0 })
                {
                    updateOptions.Metadata = request.Metadata.ToDictionary(kv => kv.Key, kv => kv.Value);
                }

                paymentIntent = await service.UpdateAsync(
                    paymentIntent.Id,
                    updateOptions,
                    cancellationToken: cancellationToken);
            }
        }
        else
        {
            var createOptions = new PaymentIntentCreateOptions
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

            paymentIntent = await service.CreateAsync(
                createOptions,
                cancellationToken: cancellationToken);
        }

        var status = MapStatus(paymentIntent.Status);
        var nextActionType = paymentIntent.NextAction?.Type;
        var requiresAction = status == PaymentStatus.RequiresAction ||
            string.Equals(nextActionType, "use_stripe_sdk", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(nextActionType, "redirect_to_url", StringComparison.OrdinalIgnoreCase);

        return new PaymentIntentResult(
            paymentIntent.Id,
            status,
            paymentIntent.ClientSecret,
            requiresAction,
            Name,
            paymentIntent.LastPaymentError?.Code,
            paymentIntent.LastPaymentError?.Message);
    }

    public PaymentWebhookEvent ConstructEvent(string payload, string signatureHeader)
    {
        EnsureWebhookSecret();

        var stripeEvent = EventUtility.ConstructEvent(
            payload,
            signatureHeader,
            _options.WebhookSecret);

        if (stripeEvent.Data.Object is not PaymentIntent paymentIntent)
        {
            throw new InvalidOperationException($"Received unsupported Stripe webhook object '{stripeEvent.Data.Object?.Object}'.");
        }

        var metadata = paymentIntent.Metadata != null
            ? new Dictionary<string, string>(paymentIntent.Metadata)
            : new Dictionary<string, string>();

        int? orderId = null;
        if (metadata.TryGetValue("orderId", out var orderIdValue) &&
            int.TryParse(orderIdValue, out var parsedOrderId))
        {
            orderId = parsedOrderId;
        }

        var status = MapStatus(paymentIntent.Status);

        status = stripeEvent.Type switch
        {
            Events.PaymentIntentPaymentFailed => PaymentStatus.Failed,
            Events.PaymentIntentRequiresAction => PaymentStatus.RequiresAction,
            Events.PaymentIntentProcessing => PaymentStatus.Processing,
            Events.PaymentIntentCanceled => PaymentStatus.Canceled,
            Events.PaymentIntentSucceeded => PaymentStatus.Succeeded,
            _ => status
        };

        var occurredAt = DateTimeOffset.UtcNow;

        return new PaymentWebhookEvent(
            Name,
            stripeEvent.Id,
            stripeEvent.Type,
            paymentIntent.Id,
            status,
            orderId,
            occurredAt,
            metadata,
            paymentIntent.LastPaymentError?.Code,
            paymentIntent.LastPaymentError?.Message);
    }

    private PaymentIntentService EnsurePaymentIntentService()
    {
        if (_paymentIntentService is not null)
        {
            return _paymentIntentService;
        }

        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            throw new InvalidOperationException("Stripe API key is not configured.");
        }

        var client = new StripeClient(_options.ApiKey);
        _paymentIntentService = new PaymentIntentService(client);

        return _paymentIntentService;
    }

    private void EnsureWebhookSecret()
    {
        if (string.IsNullOrWhiteSpace(_options.WebhookSecret))
        {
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
        => (long)Math.Round(amount * 100m, MidpointRounding.AwayFromZero);
}
