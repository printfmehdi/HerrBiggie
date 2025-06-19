using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Web.Constants;
using HerrBiggie.Web.Dtos.Order;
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
        Order order,
        CancellationToken ct)
    {
        var oderCreatedSignal = new OrderDto
        {
            Id = order.Id,
            CustomerId = order.CustomerId,
            Status = order.Status.ToString(),
            TotalPrice = order.TotalPrice,
            CreatedAt = order.Created,
            LastModified = order.LastModified,
            Items = order.OrderItems.Select(i => new OrderDto.OrderItemDto
            {
                Id = i.Id,
                Name = i.Product.Name,
                Quantity = i.Quantity,
                Price = i.UnitPrice,
                Modifications = i.IngredientModifications.Select(m => new OrderDto.IngredientModificationDto
                {
                    Id = m.IngredientId,
                    Name = m.Ingredient.Name,
                    Type = m.ModificationType.ToString(),
                    ExtraPrice = m.ExtraPrice
                }).ToList()
            }).ToList()
        };

        return _hub.Clients.All.SendAsync(
            SignalREvents.OrderCreated,
            oderCreatedSignal,
            ct);
    }
}
