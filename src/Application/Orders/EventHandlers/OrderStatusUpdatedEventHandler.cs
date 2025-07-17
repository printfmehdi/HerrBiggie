using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Events.Orders;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.EventHandlers;

public class OrderStatusUpdatedEventHandler : INotificationHandler<OrderStatusUpdatedEvent>
{
    private readonly ILogger<OrderStatusUpdatedEventHandler> _logger;
    private readonly IOrderNotificationService _notifier;

    public OrderStatusUpdatedEventHandler(
        ILogger<OrderStatusUpdatedEventHandler> logger,
        IOrderNotificationService notifier)
    {
        _logger = logger;
        _notifier = notifier;
    }

    public async Task Handle(
        OrderStatusUpdatedEvent notification,
        CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Order {OrderId} status changed from {OldStatus} to {NewStatus}",
            notification.Order.Id,
            notification.OldStatus,
            notification.NewStatus);

        await _notifier.NotifyOrderUpdatedAsync(
            notification.Order,
            cancellationToken);
    }
}
