using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.OrderItems.Command;

public record DeleteOrderItemCommand(int OrderItemId) : IRequest;

public class DeleteOrderItemCommandHandler : IRequestHandler<DeleteOrderItemCommand>
{
    private readonly IApplicationDbContext _context;

    public DeleteOrderItemCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task Handle(DeleteOrderItemCommand request, CancellationToken cancellationToken)
    {
        var orderItem = await _context.OrderItems
            .FirstOrDefaultAsync(oi => oi.Id == request.OrderItemId, cancellationToken);

        Guard.Against.NotFound(request.OrderItemId, orderItem);

        var order = await _context.Orders
            .Include(o => o.OrderItems)
            .FirstOrDefaultAsync(o => o.Id == orderItem.OrderId, cancellationToken);

        Guard.Against.NotFound(orderItem.OrderId, order);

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

        await _context.SaveChangesAsync(cancellationToken);
    }
}
