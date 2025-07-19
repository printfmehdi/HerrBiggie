using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;

namespace HerrBiggie.Application.Orders.Queries.GetOrdersBySessionId;

public record GetOrdersBySessionIdQuery(string? SessionId) : IRequest<GetOrdersBySessionIdDto>;

public class GetOrdersBySessionIdQueryHandler : IRequestHandler<GetOrdersBySessionIdQuery, GetOrdersBySessionIdDto>
{
    private readonly IApplicationDbContext _context;
    public GetOrdersBySessionIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<GetOrdersBySessionIdDto> Handle(GetOrdersBySessionIdQuery request, CancellationToken cancellationToken)
    {
        Guard.Against.Null(request.SessionId, nameof(request.SessionId));

        var customer = await _context.Customers
            .FirstOrDefaultAsync(c => c.SessionId == request.SessionId, cancellationToken);

        if (customer == null)
        {
            return new GetOrdersBySessionIdDto(
                [],
                0);
        }

        var orders = await _context.Orders
            .Where(o => o.CustomerId == customer.Id)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.ProductVariant)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.OptionSelections)
                    .ThenInclude(os => os.VariantOption)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
                    .ThenInclude(im => im.Ingredient)
            .ToListAsync(cancellationToken);

        var orderDetails = orders.Select(o => new OrderDetailsDto(
            o.Id,
            o.CustomerId,
            o.TotalPrice,
            o.Status,
            o.OrderItems.Select(oi => new OrderItemDto(
                oi.Id,
                oi.ProductId,
                oi.ProductVariantId,
                oi.Product.Name,
                oi.Quantity,
                oi.UnitPrice,
                oi.IngredientModifications.Select(im => new OrderItemIngredientModificationDto(
                    im.IngredientId,
                    im.Ingredient.Name,
                    im.ModificationType,
                    im.ExtraPrice
                )).ToList(),
                oi.OptionSelections.Select(os => new OrderItemOptionSelectionDto(
                    os.VariantOptionId,
                    os.VariantOption.Name,
                    os.PriceAdjustment
                )).ToList()
            )).ToList()
        )).ToList();

        var totalPrice = orderDetails.Sum(o => o.TotalPrice);

        return new GetOrdersBySessionIdDto(
           orderDetails,
           totalPrice
       );
    }
}
