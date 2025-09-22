using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Application.Common.Interfaces;

public interface IOrderNotificationService
{
    Task NotifyOrderCreatedAsync(
        Order order,
        CancellationToken ct);

    Task NotifyOrderUpdatedAsync(
        Order order,
        CancellationToken ct);

    Task NotifyOrderPaymentStatusUpdatedAsync(
        Order order,
        CancellationToken ct);

    Task NotifyOrderPaidAsync(
        Order order,
        CancellationToken ct);
}
