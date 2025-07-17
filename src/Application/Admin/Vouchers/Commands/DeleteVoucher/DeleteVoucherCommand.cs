using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.Admin.Vouchers.Commands.DeleteVoucher;

public record DeleteVoucherCommand(int Id) : IRequest<bool>;

public class DeleteVoucherCommandHandler : IRequestHandler<DeleteVoucherCommand, bool>
{
    private readonly IApplicationDbContext _context;

    public DeleteVoucherCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> Handle(
        DeleteVoucherCommand request,
        CancellationToken cancellationToken)
    {
        var entity = await _context.Vouchers.FindAsync(
            request.Id,
            cancellationToken);

        if (entity == null)
        {
            return false;
        }

        _context.Vouchers.Remove(entity);

        await _context.SaveChangesAsync(cancellationToken);

        return true;
    }
}
