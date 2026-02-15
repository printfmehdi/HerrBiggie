using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Domain.Events.Orders;

namespace HerrBiggie.Domain.Entities.Orders;

public class Order : BaseAuditableEntity
{
    public Order()
    {
        Payment = new OrderPayment { Order = this };
    }

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public int? VoucherId { get; set; }
    public Voucher? Voucher { get; set; }

    public decimal TotalPrice { get; set; }

    public OrderPayment Payment { get; private set; }

    public string? CustomerNote { get; private set; }


    private OrderStatus _status = OrderStatus.Pending;
    public OrderStatus Status
    {
        get => _status;
        set
        {
            if (value == _status)
            {
                return;
            }

            var oldStatus = _status;
            _status = value;
            AddDomainEvent(new OrderStatusUpdatedEvent(this, oldStatus, value));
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
        Payment.SetPaymentMethod(method);
    }

    public void SetPaymentIntent(
        string provider,
        string paymentIntentId)
    {
        Payment.SetPaymentIntent(provider, paymentIntentId);
    }

    public void UpdatePaymentStatus(
        PaymentStatus newStatus,
        DateTimeOffset? occurredAt = null,
        string? failureCode = null,
        string? failureMessage = null)
    {
        var previousStatus = Payment.UpdateStatus(newStatus, occurredAt, failureCode, failureMessage);

        if (!previousStatus.HasValue)
        {
            return;
        }

        if (Payment.PaymentStatus == PaymentStatus.Succeeded)
        {
            AddDomainEvent(new OrderPaidEvent(this));
        }

        AddDomainEvent(new OrderPaymentStatusUpdatedEvent(this, previousStatus.Value, Payment.PaymentStatus));
    }

    public void AddCreatedEvent()
    {
        AddDomainEvent(new OrderCreatedEvent(this));
    }
}
