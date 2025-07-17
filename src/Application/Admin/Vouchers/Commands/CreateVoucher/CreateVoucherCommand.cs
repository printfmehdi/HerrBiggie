using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities.Vouchers;

namespace HerrBiggie.Application.Admin.Vouchers.Commands.CreateVoucher;

public record CreateVoucherCommand(
    string Code,
    decimal DiscountPercentage,
    DateTimeOffset? ExpiryDate,
    bool IsUsed) : IRequest<int>;

public class CreateVoucherCommandHandler : IRequestHandler<CreateVoucherCommand, int>
{
    private readonly IApplicationDbContext _context;

    public CreateVoucherCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<int> Handle(
        CreateVoucherCommand request,
        CancellationToken cancellationToken)
    {
        var entity = new Voucher
        {
            Code = request.Code,
            DiscountPercentage = request.DiscountPercentage,
            ExpiryDate = request.ExpiryDate,
            IsUsed = request.IsUsed
        };

        _context.Vouchers.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        return entity.Id;
    }
}
