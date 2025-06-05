using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HerrBiggie.Web.Endpoints;

[Authorize(Roles = "Kitchen")]
public class AdminOrdersEndpoints : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet(GetOrders)
            .MapPut(UpdateStatus, "{id}/status");
    }

    public async Task<IResult> GetOrders(
        [FromServices] IApplicationDbContext context,
        [FromQuery] OrderStatus? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = context.Orders
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
                    .ThenInclude(im => im.Ingredient)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(o => o.Status == status);
        }

        var orders = await query
            .OrderBy(o => o.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(o => new
            {
                o.Id,
                o.TotalPrice,
                o.Status,
                Items = o.OrderItems.Select(oi => new
                {
                    oi.Id,
                    oi.ProductId,
                    oi.Quantity,
                    oi.UnitPrice,
                    IngredientModifications = oi.IngredientModifications.Select(im => new
                    {
                        im.IngredientId,
                        im.ModificationType,
                        im.ExtraPrice,
                        IngredientName = im.Ingredient.Name
                    })
                })
            })
            .ToListAsync();

        return Results.Ok(orders);
    }

    public async Task<IResult> UpdateStatus(
        [FromServices] ISender sender,
        int id,
        [FromBody] UpdateStatusRequest request)
    {
        await sender.Send(new HerrBiggie.Application.Orders.Commands.UpdateStatus.UpdateOrderStatusCommand
        {
            OrderId = id,
            NewStatus = request.Status
        });

        return Results.NoContent();
    }
}

public record UpdateStatusRequest(OrderStatus Status);
