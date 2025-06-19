using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Common.Models;
using HerrBiggie.Domain.Enums;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace HerrBiggie.Application.Orders.Commands.UpdateStatus;

public record UpdateOrderStatusCommand : IRequest
{
    public int OrderId { get; init; }

    public required string Status { get; init; }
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

        if (!Enum.TryParse<OrderStatus>(
            request.Status,
            true,
            out var newStatus))
        {
            return;
        }

        order.Status = newStatus;
        order.LastModified = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
    }
}
