using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Commands.DeleteOrder;

public record DeleteOrderCommand(int Id) : IRequest;

public class DeleteOrderCommandHandler : IRequestHandler<DeleteOrderCommand>
{
    private readonly IApplicationDbContext _context;

    public DeleteOrderCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task Handle(DeleteOrderCommand request, CancellationToken cancellationToken)
    {
        var order = await _context.Orders
            .FindAsync([request.Id], cancellationToken);

        Guard.Against.NotFound(request.Id, order);

        if (order.Status != OrderStatus.Pending)
        {
            return;
        }

        _context.Orders.Remove(order);

        await _context.SaveChangesAsync(cancellationToken);
    }
}
