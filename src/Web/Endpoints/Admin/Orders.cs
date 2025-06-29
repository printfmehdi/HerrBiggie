using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Commands.UpdateStatus;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Web.Dtos.Order;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HerrBiggie.Web.Endpoints.Admin;

public class Orders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        var group = app.MapGroup(this)
            .RequireAuthorization(policyBuilder =>
                policyBuilder.RequireRole("Kitchen"));

        group.MapGet("admin-orders", GetOrders);
        group.MapPut(UpdateOrderStatus, "admin-orders/{id}/status");
    }

    public async Task<IResult> GetOrders(
        [FromServices] IApplicationDbContext context,
        [FromQuery] OrderStatus? status)
    {
        var query = context.Orders
           .Include(o => o.OrderItems)
               .ThenInclude(oi => oi.Product)
           .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
                   .ThenInclude(im => im.Ingredient)
           .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(o => o.Status == status);
        }

        var today = DateTime.UtcNow.Date;

        var orders = await query
            .Where(o => o.Created.Date == today)
            .OrderBy(o => o.Id)
            .Select(o => new OrderDto
            {
                Id = o.Id,
                CustomerId = o.CustomerId,
                Status = o.Status.ToString(),
                TotalPrice = o.TotalPrice,
                CreatedAt = o.Created,
                Items = o.OrderItems.Select(i => new OrderDto.OrderItemDto
                {
                    Id = i.Id,
                    Name = i.Product.Name,
                    Quantity = i.Quantity,
                    Price = i.UnitPrice,
                    Modifications = i.IngredientModifications.Select(m => new OrderDto.IngredientModificationDto
                    {
                        Id = m.IngredientId,
                        Type = m.ModificationType.ToString(),
                        Name = m.Ingredient.Name,
                        ExtraPrice = m.ExtraPrice
                    }).ToList()
                }).ToList()
            })
            .ToListAsync();

        return Results.Ok(new AdminOrdersDto
        {
            Orders = orders,
            TotalCount = orders.Count
        });
    }

    public async Task<Results<NoContent, BadRequest>> UpdateOrderStatus(
        ISender sender,
        int id,
        UpdateOrderStatusCommand command)
    {
        if (id != command.OrderId)
            return TypedResults.BadRequest();

        await sender.Send(command);

        return TypedResults.NoContent();
    }
}
