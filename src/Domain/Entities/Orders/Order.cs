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

    public void AddCreatedEvent()
    {
        AddDomainEvent(new OrderCreatedEvent(this));
    }
}
