using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Events.Orders;

namespace HerrBiggie.Domain.Entities.Orders;

public class Order : BaseAuditableEntity
{
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public void AddCreatedEvent()
    {
        AddDomainEvent(new OrderCreatedEvent(this));
    }

    public void AddUpdatedEvent()
    {
        AddDomainEvent(new HerrBiggie.Domain.Events.Orders.OrderUpdatedEvent(this));
    }
}
