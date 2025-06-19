using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Common.Security;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Web.Dtos.Order;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HerrBiggie.Web.Endpoints;

[Authorize(Roles = "Kitchen")]
public class AdminOrders : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapGet("orders", GetOrders);
    }

    public async Task<IResult> GetOrders(
        [FromServices] IApplicationDbContext context,
        [FromQuery] OrderStatus? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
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

        var orders = await query
            .OrderBy(o => o.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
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
}
