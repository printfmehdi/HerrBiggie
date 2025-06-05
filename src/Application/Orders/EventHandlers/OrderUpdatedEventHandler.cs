//using HerrBiggie.Domain.Events.Orders;
//using Microsoft.AspNetCore.SignalR;
//using HerrBiggie.Web.Endpoints;

//namespace HerrBiggie.Application.Orders.EventHandlers;

//public class OrderUpdatedEventHandler : INotificationHandler<OrderUpdatedEvent>
//{
//    private readonly IHubContext<OrderHub> _hubContext;

//    public OrderUpdatedEventHandler(IHubContext<OrderHub> hubContext)
//    {
//        _hubContext = hubContext;
//    }

//    public async Task Handle(OrderUpdatedEvent notification, CancellationToken cancellationToken)
//    {
//        await _hubContext.Clients.All.SendAsync("OrderUpdated", new
//        {
//            notification.Order.Id,
//            notification.Order.Status,
//            notification.Order.TotalPrice
//        }, cancellationToken);
//    }
//}
