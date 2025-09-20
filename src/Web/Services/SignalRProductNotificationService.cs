using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Web.Constants;
using HerrBiggie.Web.Infrastructure;
using Microsoft.AspNetCore.SignalR;

namespace HerrBiggie.Web.Services;

public class SignalRProductNotificationService : IProductNotificationService
{
    private readonly IHubContext<OrderHub> _hub;

    public SignalRProductNotificationService(IHubContext<OrderHub> hub)
    {
        _hub = hub;
    }

    public Task NotifyProductAvailabilityUpdatedAsync(
        Product product,
        CancellationToken ct)
    {
        var payload = new ProductAvailabilityUpdatedSignal
        {
            ProductId = product.Id,
            IsAvailable = product.IsAvailable
        };

        return _hub.Clients.All.SendAsync(
            SignalREvents.ProductAvailabilityUpdated,
            payload,
            ct);
    }

    private sealed class ProductAvailabilityUpdatedSignal
    {
        public int ProductId { get; init; }

        public bool IsAvailable { get; init; }
    }
}
