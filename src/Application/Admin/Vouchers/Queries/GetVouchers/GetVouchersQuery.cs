using HerrBiggie.Application.Admin.Vouchers.Dtos;
using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.Admin.Vouchers.Queries.GetVouchers;

public record GetVouchersQuery() : IRequest<List<VoucherDto>>;

public class GetVouchersQueryHandler : IRequestHandler<GetVouchersQuery, List<VoucherDto>>
{
    private readonly IApplicationDbContext _context;

    public GetVouchersQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<VoucherDto>> Handle(
        GetVouchersQuery request,
        CancellationToken cancellationToken)
    {
        return await _context.Vouchers
            .AsNoTracking()
            .OrderBy(v => v.Id)
            .Select(v => new VoucherDto
            {
                Id = v.Id,
                Code = v.Code,
                DiscountPercentage = v.DiscountPercentage,
                ExpiryDate = v.ExpiryDate,
                IsUsed = v.IsUsed
            })
            .ToListAsync(cancellationToken);
    }
}
