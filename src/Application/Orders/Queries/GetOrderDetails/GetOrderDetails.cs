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
                .ThenInclude(oi => oi.IngredientModifications)
                .ThenInclude(im => im.Ingredient)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        Guard.Against.NotFound(request.OrderId, order);

        return new OrderDetailsDto(
            Id: order.Id,
            CustomerId: order.Customer.Id,
            TotalPrice: order.TotalPrice,
            Status: order.Status,
            Payment: new OrderPaymentDetailsDto(
                order.Payment.PaymentStatus,
                order.Payment.PaymentMethod,
                order.Payment.PaymentProvider,
                order.Payment.PaymentIntentId,
                order.Payment.PaidAt,
                order.Payment.FailureCode,
                order.Payment.FailureMessage),
            CustomerNote: order.CustomerNote,
            Items: order.OrderItems.Select(oi => new OrderItemDto(
                Id: oi.Id,
                ProductId: oi.ProductId,
                ProductName: oi.Product.Name,
                Quantity: oi.Quantity,
                UnitPrice: oi.CalculateFinalPrice(),
                IsVeggie: oi.IsVeggie,
                PortionSize: oi.PortionSize,
                IngredientModifications: oi.IngredientModifications.Select(im => new OrderItemIngredientModificationDto(
                    im.IngredientId,
                    im.Ingredient.Name,
                    im.ModificationType,
                    im.ExtraPrice
                )).ToList()))
            .ToList()
        );
    }
}
