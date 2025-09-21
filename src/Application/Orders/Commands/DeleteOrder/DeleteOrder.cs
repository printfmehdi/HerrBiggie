using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.DeleteOrder;

public record DeleteOrderCommand(int Id) : IRequest;

public class DeleteOrderCommandHandler : IRequestHandler<DeleteOrderCommand>
{
    private readonly ILogger<DeleteOrderCommandHandler> _logger;
    private readonly IApplicationDbContext _context;

    public DeleteOrderCommandHandler(
        ILogger<DeleteOrderCommandHandler> loggger,
        IApplicationDbContext context)
    {
        _logger = loggger;
        _context = context;
    }

    public async Task Handle(
        DeleteOrderCommand request,
        CancellationToken cancellationToken)
    {
        Guard.Against.Null(request, nameof(request));

        var order = await _context
            .Orders
            .FindAsync(
                [request.Id],
                cancellationToken);

        if (order == null)
        {
            _logger.LogWarning(
                "Order with ID {OrderId} not found.",
                request.Id);

            return;
        }

        if (order.Status != OrderStatus.Pending)
        {
            _logger.LogWarning(
                "Cannot delete order with ID {OrderId} because its status is {OrderStatus}. Only orders with Pending status can be deleted.",
                request.Id,
                order.Status);

            return;
        }

        _context.Orders.Remove(order);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
