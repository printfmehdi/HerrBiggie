using HerrBiggie.Application.Admin.Orders.Dtos;
using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.Admin.Orders.Queries.GetOrder;

public record GetAdminOrderQuery(int OrderId) : IRequest<OrderDto>;

public class GetAdminOrderQueryHandler : IRequestHandler<GetAdminOrderQuery, OrderDto>
{
    private readonly IApplicationDbContext _context;

    public GetAdminOrderQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<OrderDto> Handle(
        GetAdminOrderQuery request,
        CancellationToken cancellationToken)
    {
        Guard.Against.Null(request);

        var order = await _context.Orders
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                    .ThenInclude(p => p.Category)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
                    .ThenInclude(im => im.Ingredient)
            .FirstOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        Guard.Against.NotFound(
            request.OrderId,
            order);

        return new OrderDto
        {
            Id = order.Id,
            CustomerId = order.CustomerId,
            Status = order.Status.ToString(),
            PaymentStatus = order.PaymentStatus.ToString(),
            PaymentMethod = order.PaymentMethod.ToString(),
            PaidAt = order.PaidAt,
            PaymentFailureCode = order.PaymentFailureCode,
            PaymentFailureMessage = order.PaymentFailureMessage,
            TotalPrice = order.TotalPrice,
            CreatedAt = order.Created,
            LastModified = order.LastModified,
            CustomerNote = order.CustomerNote,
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
                    Type = m.ModificationType.ToString(),
                    Name = m.Ingredient.Name,
                    ExtraPrice = m.ExtraPrice
                })]
            })]
        };
    }
}
