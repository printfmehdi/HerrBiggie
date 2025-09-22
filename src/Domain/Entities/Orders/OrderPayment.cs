namespace HerrBiggie.Domain.Entities.Orders;

public class OrderPayment : BaseAuditableEntity
{
    public int OrderId { get; set; }

    public Order Order { get; set; } = null!;

    public PaymentMethod PaymentMethod { get; private set; } = PaymentMethod.Cash;

    public string? PaymentProvider { get; private set; }

    public string? PaymentIntentId { get; private set; }

    public DateTimeOffset? PaidAt { get; private set; }

    public string? FailureCode { get; private set; }

    public string? FailureMessage { get; private set; }

    private PaymentStatus _paymentStatus = PaymentStatus.Pending;

    public PaymentStatus PaymentStatus
    {
        get => _paymentStatus;
        private set => _paymentStatus = value;
    }

    public void SetPaymentMethod(PaymentMethod method)
    {
        PaymentMethod = method;
    }

    public void SetPaymentIntent(string provider, string paymentIntentId)
    {
        PaymentProvider = provider;
        PaymentIntentId = paymentIntentId;
    }

    public PaymentStatus? UpdateStatus(
        PaymentStatus newStatus,
        DateTimeOffset? occurredAt = null,
        string? failureCode = null,
        string? failureMessage = null)
    {
        if (newStatus == _paymentStatus)
        {
            if (newStatus == PaymentStatus.Succeeded && occurredAt.HasValue && PaidAt != occurredAt)
            {
                PaidAt = occurredAt;
            }

            UpdateFailureDetails(newStatus, failureCode, failureMessage);

            return null;
        }

        var previous = _paymentStatus;
        PaymentStatus = newStatus;

        if (newStatus == PaymentStatus.Succeeded)
        {
            PaidAt = occurredAt ?? DateTimeOffset.UtcNow;
            UpdateFailureDetails(newStatus, null, null);
        }
        else
        {
            PaidAt = null;
            UpdateFailureDetails(newStatus, failureCode, failureMessage);
        }

        return previous;
    }

    private void UpdateFailureDetails(
        PaymentStatus status,
        string? failureCode,
        string? failureMessage)
    {
        switch (status)
        {
            case PaymentStatus.Failed:
                FailureCode = failureCode;
                FailureMessage = failureMessage;
                break;
            case PaymentStatus.RequiresAction:
                FailureCode = null;
                FailureMessage = failureMessage;
                break;
            case PaymentStatus.Succeeded:
                FailureCode = null;
                FailureMessage = null;
                break;
            default:
                if (status is PaymentStatus.Pending or PaymentStatus.Processing)
                {
                    FailureCode = null;
                }

                if (status is not PaymentStatus.RequiresAction)
                {
                    FailureMessage = null;
                }

                break;
        }
    }
}
