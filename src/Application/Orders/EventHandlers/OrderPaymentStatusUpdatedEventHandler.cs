using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Domain.Events.Orders;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.EventHandlers;

public class OrderPaymentStatusUpdatedEventHandler : INotificationHandler<OrderPaymentStatusUpdatedEvent>
{
    private readonly IOrderNotificationService _notifier;
    private readonly ILogger<OrderPaymentStatusUpdatedEventHandler> _logger;

    public OrderPaymentStatusUpdatedEventHandler(
        IOrderNotificationService notifier,
        ILogger<OrderPaymentStatusUpdatedEventHandler> logger)
    {
        _notifier = notifier;
        _logger = logger;
    }

    public async Task Handle(
        OrderPaymentStatusUpdatedEvent notification,
        CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Payment status for order {OrderId} changed from {OldStatus} to {NewStatus}",
            notification.Order.Id,
            notification.PreviousStatus,
            notification.NewStatus);

        await _notifier.NotifyOrderPaymentStatusUpdatedAsync(notification.Order, cancellationToken);

        if (notification.NewStatus == PaymentStatus.Succeeded)
        {
            await _notifier.NotifyOrderPaidAsync(notification.Order, cancellationToken);
        }
    }
}
