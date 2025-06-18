using HerrBiggie.Application.Common.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace HerrBiggie.Web.Services;

public class SignalROrderNotificationService : IOrderNotificationService
{
    private readonly IHubContext<OrderHub> _hub;

    public SignalROrderNotificationService(IHubContext<OrderHub> hub)
    {
        _hub = hub;
    }

    public Task NotifyOrderCreatedAsync(
        int id,
        int customerId,
        int status,
        decimal totalPrice,
        int totalItems,
        CancellationToken ct)
        => _hub.Clients.All.SendAsync("OrderCreated", new
        {
            Id = id,
            CustomerId = customerId,
            Status = status,
            TotalPrice = totalPrice,
            TotalItems = totalItems,
        }, ct);
}
