using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.ValidateVoucher
{
    public record ValidateVoucherCommand(string Code) : IRequest<VoucherDto>;

    public class ValidateVoucherCommandHandler : IRequestHandler<ValidateVoucherCommand, VoucherDto>
    {
        private readonly ILogger<ValidateVoucherCommandHandler> _logger;
        private readonly IApplicationDbContext _context;
        public ValidateVoucherCommandHandler(
            ILogger<ValidateVoucherCommandHandler> logger,
            IApplicationDbContext context)
        {
            _logger = logger;
            _context = context;
        }
        public async Task<VoucherDto> Handle(
            ValidateVoucherCommand request,
            CancellationToken cancellationToken)
        {
            var voucher = await _context.Vouchers
                .AsNoTracking()
                .SingleOrDefaultAsync(v => v.Code == request.Code, cancellationToken: cancellationToken);

            if (voucher is null)
            {
                _logger.LogWarning("Voucher '{VoucherCode}' not found.", request.Code);

                return new VoucherDto(
                    DiscountPercentage: 0
                );
            }

            if (voucher.IsUsed ||
                voucher.ExpiryDate < DateTime.UtcNow)
            {
                _logger.LogWarning("Voucher '{VoucherCode}' is either used or expired.", request.Code);

                return new VoucherDto(
                    DiscountPercentage: 0
                );
            }

            return new VoucherDto
            (
                DiscountPercentage: voucher.DiscountPercentage
            );
        }
    }
}
