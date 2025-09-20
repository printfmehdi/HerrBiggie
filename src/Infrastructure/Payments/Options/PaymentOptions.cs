using HerrBiggie.Application.Common.Interfaces.Payments;

namespace HerrBiggie.Infrastructure.Payments.Options;

public class PaymentOptions : IPaymentConfiguration
{
    public const string SectionName = "Payments";

    public string Currency { get; set; } = "eur";

    public StripeOptions Stripe { get; set; } = new();
}

public class StripeOptions
{
    public string ApiKey { get; set; } = string.Empty;

    public string PublishableKey { get; set; } = string.Empty;

    public string WebhookSecret { get; set; } = string.Empty;
}
