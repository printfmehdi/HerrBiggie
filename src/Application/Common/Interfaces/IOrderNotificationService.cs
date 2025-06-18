namespace HerrBiggie.Application.Common.Interfaces;

public interface IOrderNotificationService
{
    Task NotifyOrderCreatedAsync(
        int id,
        int customerId,
        int status,
        decimal totalPrice,
        int totalItems,
        CancellationToken ct);
}
