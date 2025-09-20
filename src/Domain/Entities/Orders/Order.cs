using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Domain.Events.Orders;

namespace HerrBiggie.Domain.Entities.Orders;

public class Order : BaseAuditableEntity
{
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public int? VoucherId { get; set; }
    public Voucher? Voucher { get; set; }

    public decimal TotalPrice { get; set; }

    public PaymentMethod PaymentMethod { get; private set; } = PaymentMethod.Cash;

    public string? PaymentProvider { get; private set; }

    public string? PaymentIntentId { get; private set; }

    public DateTimeOffset? PaidAt { get; private set; }

    public string? PaymentFailureCode { get; private set; }

    public string? PaymentFailureMessage { get; private set; }

    private PaymentStatus _paymentStatus = PaymentStatus.Pending;
    public PaymentStatus PaymentStatus
    {
        get => _paymentStatus;
        private set => _paymentStatus = value;
    }

    public string? CustomerNote { get; private set; }


    private OrderStatus _status = OrderStatus.Pending;
    public OrderStatus Status
    {
        get => _status;
        set
        {
            if (value != _status)
            {
                var oldStatus = _status;
                _status = value;
                AddDomainEvent(new OrderStatusUpdatedEvent(this, oldStatus, value));
            }
        }
    }

    public void SetCustomerNote(string? note)
    {
        if (string.IsNullOrWhiteSpace(note))
        {
            CustomerNote = null;

            return;
        }

        note = note.Trim();

        if (note.Length > 500) note = note[..500];

        CustomerNote = note;
    }

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public void SetPaymentMethod(PaymentMethod method)
    {
        PaymentMethod = method;
    }

    public void SetPaymentIntent(string provider, string paymentIntentId)
    {
        PaymentProvider = provider;
        PaymentIntentId = paymentIntentId;
    }

    public void UpdatePaymentStatus(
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

            return;
        }

        var previous = _paymentStatus;
        PaymentStatus = newStatus;

        if (newStatus == PaymentStatus.Succeeded)
        {
            PaidAt = occurredAt ?? DateTimeOffset.UtcNow;
            UpdateFailureDetails(newStatus, null, null);
            AddDomainEvent(new OrderPaidEvent(this));
        }
        else
        {
            PaidAt = null;
            UpdateFailureDetails(newStatus, failureCode, failureMessage);
        }

        AddDomainEvent(new OrderPaymentStatusUpdatedEvent(this, previous, newStatus));
    }

    private void UpdateFailureDetails(
        PaymentStatus status,
        string? failureCode,
        string? failureMessage)
    {
        switch (status)
        {
            case PaymentStatus.Failed:
                PaymentFailureCode = failureCode;
                PaymentFailureMessage = failureMessage;
                break;
            case PaymentStatus.RequiresAction:
                PaymentFailureCode = null;
                PaymentFailureMessage = failureMessage;
                break;
            case PaymentStatus.Succeeded:
                PaymentFailureCode = null;
                PaymentFailureMessage = null;
                break;
            default:
                if (status is PaymentStatus.Pending or PaymentStatus.Processing)
                {
                    PaymentFailureCode = null;
                }

                if (status is not PaymentStatus.RequiresAction)
                {
                    PaymentFailureMessage = null;
                }

                break;
        }
    }

    public void AddCreatedEvent()
    {
        AddDomainEvent(new OrderCreatedEvent(this));
    }
}
