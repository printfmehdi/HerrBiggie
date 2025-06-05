using HerrBiggie.Domain.Events.Orders;
using Microsoft.AspNetCore.SignalR;
using HerrBiggie.Web.Endpoints;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.EventHandlers;

public class OrderCreatedEventHandler : INotificationHandler<OrderCreatedEvent>
{
    private readonly ILogger<OrderCreatedEventHandler> _logger;
    private readonly IHubContext<OrderHub> _hubContext;

    public OrderCreatedEventHandler(ILogger<OrderCreatedEventHandler> logger, IHubContext<OrderHub> hubContext)
    {
        _logger = logger;
        _hubContext = hubContext;
    }

    public async Task Handle(OrderCreatedEvent notification, CancellationToken cancellationToken)
    {
        _logger.LogInformation("Order {OrderId} created", notification.Order.Id);
        await _hubContext.Clients.All.SendAsync("OrderCreated", new
        {
            notification.Order.Id,
            notification.Order.Status,
            notification.Order.TotalPrice
        }, cancellationToken);
    }
}
