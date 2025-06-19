using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Enums;

namespace HerrBiggie.Application.Orders.Commands.UpdateStatus;

public record UpdateOrderStatusCommand : IRequest
{
    public int OrderId { get; init; }

    public OrderStatus NewStatus { get; init; }
}

public class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand>
{
    private readonly IApplicationDbContext _context;

    public UpdateOrderStatusCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task Handle(
        UpdateOrderStatusCommand request,
        CancellationToken cancellationToken)
    {
        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

        Guard.Against.NotFound(request.OrderId, order);

        order.Status = request.NewStatus;
        order.LastModified = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
    }
}
