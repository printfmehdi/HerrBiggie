using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Domain.Events.Orders;

public class OrderPaidEvent(Order order) : BaseEvent
{
    public Order Order { get; } = order;
}
