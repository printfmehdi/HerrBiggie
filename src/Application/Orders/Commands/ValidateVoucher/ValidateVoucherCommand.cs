using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.Orders.Commands.ValidateVoucher
{
    public record ValidateVoucherCommand(string Code) : IRequest<bool>;

    public class ValidateVoucherCommandHandler : IRequestHandler<ValidateVoucherCommand, bool>
    {
        private readonly IApplicationDbContext _context;
        public ValidateVoucherCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }
        public async Task<bool> Handle(
            ValidateVoucherCommand request,
            CancellationToken cancellationToken)
        {
            var voucher = await _context.Vouchers
                .AsNoTracking()
                .SingleOrDefaultAsync(v => v.Code == request.Code);

            if (voucher == null ||
                !voucher.IsUsed ||
                voucher.ExpiryDate < DateTime.UtcNow)
            {
                return false;
            }

            return true;
        }
    }
}
