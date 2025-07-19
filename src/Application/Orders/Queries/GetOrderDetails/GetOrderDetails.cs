using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;

namespace HerrBiggie.Application.Orders.Queries.GetOrderDetails;

public record GetOrderDetailsQuery(int OrderId) : IRequest<OrderDetailsDto>;

public class GetOrderDetailsQueryHandler : IRequestHandler<GetOrderDetailsQuery, OrderDetailsDto>
{
    private readonly IApplicationDbContext _context;

    public GetOrderDetailsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<OrderDetailsDto> Handle(GetOrderDetailsQuery request, CancellationToken cancellationToken)
    {
        var order = await _context.Orders
            .Include(o => o.Customer)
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
            .FirstOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        Guard.Against.NotFound(request.OrderId, order);

        return new OrderDetailsDto(
            Id: order.Id,
            CustomerId: order.Customer.Id,
            TotalPrice: order.TotalPrice,
            Status: order.Status,
            Items: order.OrderItems.Select(oi => new OrderItemDto(
                Id: oi.Id,
                ProductId: oi.ProductId,
                ProductVariantId: oi.ProductVariantId,
                ProductName: oi.Product.Name,
                Quantity: oi.Quantity,
                UnitPrice: oi.UnitPrice,
                IngredientModifications: oi.IngredientModifications.Select(im => new OrderItemIngredientModificationDto(
                    im.IngredientId,
                    im.Ingredient.Name,
                    im.ModificationType,
                    im.ExtraPrice
                )).ToList(),
                OptionSelections: oi.OptionSelections.Select(os => new OrderItemOptionSelectionDto(
                    os.VariantOptionId,
                    os.VariantOption.Name,
                    os.PriceAdjustment
                )).ToList()))
            .ToList()
        );
    }
}
