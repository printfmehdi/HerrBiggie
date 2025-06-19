using HerrBiggie.Domain.Entities.Orders;

namespace HerrBiggie.Application.Common.Interfaces;

public interface IOrderNotificationService
{
    Task NotifyOrderCreatedAsync(
        Order order,
        CancellationToken ct);
}
