using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Events.Products;

namespace HerrBiggie.Application.Admin.Products.Commands.SetProductAvailability;

public record SetProductAvailabilityCommand(int ProductId, bool IsAvailable) : IRequest<Unit>;

public class SetProductAvailabilityCommandHandler : IRequestHandler<SetProductAvailabilityCommand, Unit>
{
    private readonly IApplicationDbContext _context;

    public SetProductAvailabilityCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Unit> Handle(SetProductAvailabilityCommand request, CancellationToken cancellationToken)
    {
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == request.ProductId, cancellationToken);

        Guard.Against.NotFound(request.ProductId, product);

        if (product!.IsAvailable == request.IsAvailable)
        {
            return Unit.Value;
        }

        product.IsAvailable = request.IsAvailable;
        product.AddDomainEvent(new ProductAvailabilityUpdatedEvent(product));

        await _context.SaveChangesAsync(cancellationToken);

        return Unit.Value;
    }
}
