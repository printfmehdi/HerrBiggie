using HerrBiggie.Application.Admin.Orders.Dtos;
using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Web.Constants;
using Microsoft.AspNetCore.SignalR;

namespace HerrBiggie.Web.Services;

public class SignalROrderNotificationService : IOrderNotificationService
{
    private readonly IHubContext<OrderHub> _hub;

    public SignalROrderNotificationService(IHubContext<OrderHub> hub)
    {
        _hub = hub;
    }

    private static OrderDto MapOrder(Order order)
    {
        return new OrderDto
        {
            Id = order.Id,
            CustomerId = order.CustomerId,
            Status = order.Status.ToString(),
            CustomerNote = order.CustomerNote,
            Payment = new Application.Orders.Dtos.OrderPaymentDetailsDto(
                order.Payment.PaymentStatus,
                order.Payment.PaymentMethod,
                order.Payment.PaymentProvider,
                order.Payment.PaymentIntentId,
                order.Payment.PaidAt,
                order.Payment.FailureCode,
                order.Payment.FailureMessage),
            TotalPrice = order.TotalPrice,
            CreatedAt = order.Created,
            LastModified = order.LastModified,
            Items = [.. order.OrderItems.Select(i => new OrderItemDto
            {
                Id = i.Id,
                Name = i.Product.Name,
                Quantity = i.Quantity,
                Price = i.CalculateFinalPrice(),
                Category = i.Product.Category.Name,
                IsVeggie = i.IsVeggie,
                PortionSize = i.PortionSize,
                Modifications = [.. i.IngredientModifications.Select(m => new IngredientModificationDto
                {
                    Id = m.IngredientId,
                    Name = m.Ingredient.Name,
                    Type = m.ModificationType.ToString(),
                    ExtraPrice = m.ExtraPrice
                })]
            })]
        };
    }

    public Task NotifyOrderCreatedAsync(
        Order order,
        CancellationToken ct)
    {
        var signal = MapOrder(order);

        return _hub.Clients.All.SendAsync(
            SignalREvents.OrderCreated,
            signal,
            ct);
    }

    public Task NotifyOrderUpdatedAsync(
        Order order,
        CancellationToken ct)
    {
        var signal = MapOrder(order);

        return _hub.Clients.All.SendAsync(
            SignalREvents.OrderUpdated,
            signal,
            ct);
    }

    public Task NotifyOrderPaymentStatusUpdatedAsync(
        Order order,
        CancellationToken ct)
    {
        var signal = MapOrder(order);

        return _hub.Clients.All.SendAsync(
            SignalREvents.OrderPaymentUpdated,
            signal,
            ct);
    }

    public Task NotifyOrderPaidAsync(
        Order order,
        CancellationToken ct)
    {
        var signal = MapOrder(order);

        return _hub.Clients.All.SendAsync(
            SignalREvents.OrderPaid,
            signal,
            ct);
    }
}
