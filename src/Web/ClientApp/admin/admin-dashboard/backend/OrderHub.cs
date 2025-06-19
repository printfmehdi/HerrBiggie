// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.SignalR;
// using System.Threading.Tasks;

// namespace HerrBeggie.WebUI.Hubs
// {
//     [Authorize]
//     public class OrderHub : Hub, IOrderHub
//     {
//         private readonly IHubContext<OrderHub> _hubContext;

//         public OrderHub(IHubContext<OrderHub> hubContext)
//         {
//             _hubContext = hubContext;
//         }

//         public async Task OrderCreated(OrderDto order)
//         {
//             await _hubContext.Clients.All.SendAsync("OrderCreated", order);
//         }

//         public async Task OrderUpdated(OrderDto order)
//         {
//             await _hubContext.Clients.All.SendAsync("OrderUpdated", order);
//         }

//         public override async Task OnConnectedAsync()
//         {
//             // Log connection or add to groups if needed
//             await base.OnConnectedAsync();
//         }

//         public override async Task OnDisconnectedAsync(Exception? exception)
//         {
//             // Log disconnection or remove from groups if needed
//             await base.OnDisconnectedAsync(exception);
//         }
//     }

//     public interface IOrderHub
//     {
//         Task OrderCreated(OrderDto order);
//         Task OrderUpdated(OrderDto order);
//     }

//     // Note: OrderDto is defined in AdminOrdersEndpoints.cs
// }

