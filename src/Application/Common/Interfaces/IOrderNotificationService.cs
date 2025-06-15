namespace HerrBiggie.Application.Common.Interfaces;

public interface IOrderNotificationService
{
    Task NotifyOrderCreatedAsync(
        int orderId,
        int status,
        decimal total,
        CancellationToken ct);
}
