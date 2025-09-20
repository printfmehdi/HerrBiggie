using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Application.Common.Interfaces;

public interface IProductNotificationService
{
    Task NotifyProductAvailabilityUpdatedAsync(
        Product product,
        CancellationToken ct);
}
