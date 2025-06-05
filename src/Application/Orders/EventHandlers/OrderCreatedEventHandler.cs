using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Events.Orders;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.EventHandlers;

public class OrderCreatedEventHandler : INotificationHandler<OrderCreatedEvent>
{
    private readonly ILogger<OrderCreatedEventHandler> _logger;
    private readonly IOrderNotificationService _notifier;

    public OrderCreatedEventHandler(
        ILogger<OrderCreatedEventHandler> logger,
        IOrderNotificationService notifier)
    {
        _logger = logger;
        _notifier = notifier;
    }

    public async Task Handle(
        OrderCreatedEvent notification,
        CancellationToken ct)
    {
        _logger.LogInformation(
            "Order {OrderId} created",
            notification.Order.Id);

        await _notifier.NotifyOrderCreatedAsync(
            notification.Order.Id,
            (int)notification.Order.Status,
            notification.Order.TotalPrice,
            ct);
    }
}
