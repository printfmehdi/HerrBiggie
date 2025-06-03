using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Events.Orders;

public class OrderCreatedEvent : BaseEvent
{
    public OrderCreatedEvent(Order order)
    {
        Order = order;
    }

    public Order Order { get; }
}
