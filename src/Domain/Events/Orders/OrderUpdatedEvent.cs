using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Events.Orders;

public class OrderUpdatedEvent : BaseEvent
{
    public OrderUpdatedEvent(Order order)
    {
        Order = order;
    }

    public Order Order { get; }
}
