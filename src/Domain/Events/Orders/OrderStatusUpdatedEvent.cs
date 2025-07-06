using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Events.Orders;

public class OrderStatusUpdatedEvent : BaseEvent
{
    public OrderStatusUpdatedEvent(
        Order order,
        OrderStatus oldStatus,
        OrderStatus newStatus)
    {
        Order = order;
        OldStatus = oldStatus;
        NewStatus = newStatus;
    }

    public Order Order { get; }
    public OrderStatus OldStatus { get; }
    public OrderStatus NewStatus { get; }
}
