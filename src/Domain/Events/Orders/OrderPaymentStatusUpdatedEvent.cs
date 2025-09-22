using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Domain.Events.Orders;

public class OrderPaymentStatusUpdatedEvent(Order order, PaymentStatus previousStatus, PaymentStatus newStatus) : BaseEvent
{
    public Order Order { get; } = order;

    public PaymentStatus PreviousStatus { get; } = previousStatus;

    public PaymentStatus NewStatus { get; } = newStatus;
}
