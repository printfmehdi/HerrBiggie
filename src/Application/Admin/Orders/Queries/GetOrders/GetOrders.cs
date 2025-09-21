using HerrBiggie.Application.Admin.Orders.Dtos;
using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Application.Admin.Orders.Queries.GetOrders
{
    public record GetAdminOrdersQuery() : IRequest<AdminOrdersDto>;

    public class GetAdminOrdersHandler : IRequestHandler<GetAdminOrdersQuery, AdminOrdersDto>
    {
        private readonly IApplicationDbContext _context;

        public GetAdminOrdersHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<AdminOrdersDto> Handle(
            GetAdminOrdersQuery request,
            CancellationToken cancellationToken)
        {
            var query = _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.IngredientModifications)
                        .ThenInclude(im => im.Ingredient)
                .Include(o => o.Payment)
                .AsQueryable();

            var today = DateTime.UtcNow.Date; // only for testing perpose, should be replaced with actual date logic

            var orders = await query
                .Where(o => o.Created.Date == today)
                .OrderBy(o => o.Id)
                .Select(o => new OrderDto
                {
                    Id = o.Id,
                    CustomerId = o.CustomerId,
                    Status = o.Status.ToString(),
                    Payment = new Application.Orders.Dtos.OrderPaymentDetailsDto(
                        o.Payment.PaymentStatus,
                        o.Payment.PaymentMethod,
                        o.Payment.PaymentProvider,
                        o.Payment.PaymentIntentId,
                        o.Payment.PaidAt,
                        o.Payment.FailureCode,
                        o.Payment.FailureMessage),
                    TotalPrice = o.TotalPrice,
                    CreatedAt = o.Created,
                    LastModified = o.LastModified,
                    CustomerNote = o.CustomerNote,
                    Items = o.OrderItems.Select(i => new OrderItemDto
                    {
                        Id = i.Id,
                        Name = i.Product.Name,
                        Quantity = i.Quantity,
                        Price = i.CalculateFinalPrice(),
                        Category = i.Product.Category.Name,
                        IsVeggie = i.IsVeggie,
                        PortionSize = i.PortionSize,
                        Modifications = i.IngredientModifications.Select(m => new IngredientModificationDto
                        {
                            Id = m.IngredientId,
                            Type = m.ModificationType.ToString(),
                            Name = m.Ingredient.Name,
                            ExtraPrice = m.ExtraPrice
                        }).ToList()
                    }).ToList()
                })
                .ToListAsync();

            return new AdminOrdersDto
            {
                Orders = orders,
                TotalCount = orders.Count,
            };
        }
    }
}
