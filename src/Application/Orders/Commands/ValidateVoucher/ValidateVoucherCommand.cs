using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;

namespace HerrBiggie.Application.Orders.Commands.ValidateVoucher
{
    public record ValidateVoucherCommand(string Code) : IRequest<VoucherDto>;

    public class ValidateVoucherCommandHandler : IRequestHandler<ValidateVoucherCommand, VoucherDto>
    {
        private readonly IApplicationDbContext _context;
        public ValidateVoucherCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<VoucherDto> Handle(
            ValidateVoucherCommand request,
            CancellationToken cancellationToken)
        {
            var voucher = await _context.Vouchers
                .AsNoTracking()
                .SingleOrDefaultAsync(v => v.Code == request.Code);

            Guard.Against.Null(voucher, nameof(voucher), $"Voucher with code '{request.Code}' not found.");

            if (voucher.IsUsed ||
                voucher.ExpiryDate < DateTime.UtcNow)
            {
                throw new InvalidOperationException($"Voucher '{request.Code}' is either used or expired.");
            }

            return new VoucherDto
            (
                DiscountPercentage: voucher.DiscountPercentage
            );
        }
    }
}
