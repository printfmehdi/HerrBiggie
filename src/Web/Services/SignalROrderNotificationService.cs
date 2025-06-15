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
        int status,
        decimal total,
        CancellationToken ct)
        => _hub.Clients.All.SendAsync("OrderCreated", new
        {
            Id = id,
            Status = status,
            Total = total
        }, ct);
}
