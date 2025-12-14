using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;

namespace HerrBiggie.Application.Orders.Queries.GetOrdersBySessionId;

public record GetOrdersBySessionIdQuery(string SessionId) : IRequest<GetOrdersBySessionIdDto>;

public class GetOrdersBySessionIdQueryHandler : 
    IRequestHandler<GetOrdersBySessionIdQuery, GetOrdersBySessionIdDto>
{
    private readonly IApplicationDbContext _context;
    public GetOrdersBySessionIdQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<GetOrdersBySessionIdDto> Handle(
        GetOrdersBySessionIdQuery request,
        CancellationToken cancellationToken)
    {
        var customer = await _context.Customers
            .FirstOrDefaultAsync(c => c.SessionId == request.SessionId, cancellationToken);

        if (customer == null)
        {
            throw new NotFoundException(
              $"Customer with Session ID {request.SessionId} not found",
              request.SessionId);
        }

        var orders = await _context.Orders
            .Where(o => o.CustomerId == customer.Id)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.IngredientModifications)
                    .ThenInclude(im => im.Ingredient)
            .Include(o => o.Payment)
            .ToListAsync(cancellationToken);

        var orderDetails = orders.Select(o => new OrderDetailsDto(
            o.Id,
            o.CustomerId,
            o.TotalPrice,
            o.Status,
            new OrderPaymentDetailsDto(
                o.Payment.PaymentStatus,
                o.Payment.PaymentMethod,
                o.Payment.PaymentProvider,
                o.Payment.PaymentIntentId,
                o.Payment.PaidAt,
                o.Payment.FailureCode,
                o.Payment.FailureMessage),
            o.CustomerNote,
            o.OrderItems.Select(oi => new OrderItemDto(
                oi.Id,
                oi.ProductId,
                oi.Product.Name,
                oi.Quantity,
                oi.CalculateFinalPrice(),
                oi.IsVeggie,
                oi.PortionSize,
                oi.IngredientModifications.Select(im => new OrderItemIngredientModificationDto(
                    im.IngredientId,
                    im.Ingredient.Name,
                    im.ModificationType,
                    im.ExtraPrice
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
