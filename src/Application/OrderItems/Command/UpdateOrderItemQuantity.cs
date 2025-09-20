using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.OrderItems.Command;

public record UpdateOrderItemQuantityCommand : IRequest
{
    public int OrderItemId { get; init; }
    public int NewQuantity { get; init; }
}

public class UpdateOrderItemQuantityHandler : IRequestHandler<UpdateOrderItemQuantityCommand>
{
    private readonly IApplicationDbContext _context;

    public UpdateOrderItemQuantityHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task Handle(UpdateOrderItemQuantityCommand request, CancellationToken cancellationToken)
    {
        var orderItem = await _context.OrderItems
            .FirstOrDefaultAsync(oi => oi.Id == request.OrderItemId, cancellationToken);

        Guard.Against.NotFound(request.OrderItemId, orderItem);

        var order = await _context.Orders
            .Include(o => o.OrderItems)
            .FirstOrDefaultAsync(o => o.Id == orderItem.OrderId, cancellationToken);

        Guard.Against.NotFound(orderItem.OrderId, order);

        if (request.NewQuantity <= 0)
        {
            _context.OrderItems.Remove(orderItem);

            if (order.OrderItems.Count == 1)
            {
                _context.Orders.Remove(order);
            }
            else
            {
                order.TotalPrice = order.OrderItems
                    .Where(i => i.Id != orderItem.Id)
                    .Sum(i => i.CalculateFinalPrice() * i.Quantity);
            }
        }
        else
        {
            orderItem.Quantity = request.NewQuantity;

            order.TotalPrice = order.OrderItems
                .Sum(i => i.CalculateFinalPrice() * (i.Id == orderItem.Id ? request.NewQuantity : i.Quantity));
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}
