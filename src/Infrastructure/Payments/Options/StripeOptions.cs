namespace HerrBiggie.Infrastructure.Payments.Options
{
    public record StripeOptions
    {
        public string ApiKey { get; set; } = string.Empty;

        public string PublishableKey { get; set; } = string.Empty;

        public string WebhookSecret { get; set; } = string.Empty;
    }
}
