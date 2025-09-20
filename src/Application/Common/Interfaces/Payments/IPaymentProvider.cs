using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Common.Interfaces.Payments;

public interface IPaymentProvider
{
    string Name { get; }

    Task<PaymentIntentResult> CreateOrUpdatePaymentIntentAsync(
        PaymentIntentRequest request,
        CancellationToken cancellationToken);

    PaymentWebhookEvent ConstructEvent(
        string payload,
        string signatureHeader);
}

public interface IPaymentConfiguration
{
    string Currency { get; }
}

public record PaymentIntentRequest(
    int OrderId,
    decimal Amount,
    string Currency,
    string Description,
    string CustomerReference,
    string? ExistingPaymentIntentId,
    IReadOnlyDictionary<string, string>? Metadata = null);

public record PaymentIntentResult(
    string PaymentIntentId,
    PaymentStatus Status,
    string? ClientSecret,
    bool RequiresAction,
    string Provider,
    string? FailureCode,
    string? FailureMessage);

public record PaymentWebhookEvent(
    string Provider,
    string EventId,
    string EventType,
    string PaymentIntentId,
    PaymentStatus Status,
    int? OrderId,
    DateTimeOffset? OccurredAt,
    IReadOnlyDictionary<string, string> Metadata,
    string? FailureCode,
    string? FailureMessage);
