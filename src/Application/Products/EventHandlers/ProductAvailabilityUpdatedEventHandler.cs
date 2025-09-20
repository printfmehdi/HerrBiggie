using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Events.Products;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Products.EventHandlers;

public class ProductAvailabilityUpdatedEventHandler : INotificationHandler<ProductAvailabilityUpdatedEvent>
{
    private readonly ILogger<ProductAvailabilityUpdatedEventHandler> _logger;
    private readonly IProductNotificationService _notifier;

    public ProductAvailabilityUpdatedEventHandler(
        ILogger<ProductAvailabilityUpdatedEventHandler> logger,
        IProductNotificationService notifier)
    {
        _logger = logger;
        _notifier = notifier;
    }

    public async Task Handle(
        ProductAvailabilityUpdatedEvent notification,
        CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Product {ProductId} availability changed to {IsAvailable}",
            notification.Product.Id,
            notification.Product.IsAvailable);

        await _notifier.NotifyProductAvailabilityUpdatedAsync(
            notification.Product,
            cancellationToken);
    }
}
