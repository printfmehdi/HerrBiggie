using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Domain.Enums;
using HerrBiggie.Domain.Entities.Products;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreateOrder;

public record CreateOrderCommand : IRequest<int>
{
    public string? SessionId { get; set; }

    public string? VoucherCode { get; set; }

    public List<CreateOrderItemDto> OrderItems { get; init; } = new();
}

public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, int>
{
    private readonly IApplicationDbContext _context;
    private readonly ILogger<CreateOrderCommandHandler> _logger;

    public CreateOrderCommandHandler(
        IApplicationDbContext context,
        ILogger<CreateOrderCommandHandler> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<int> Handle(
        CreateOrderCommand request,
        CancellationToken cancellationToken)
    {
        Guard.Against.NullOrEmpty(request.SessionId, nameof(request.SessionId));

        _logger.LogInformation("Creating order for session {SessionId}", request.SessionId);

        var customer = await _context.Customers
            .SingleOrDefaultAsync(c =>
                c.SessionId == request.SessionId,
                cancellationToken);

        if (customer == null)
        {
            customer = new Customer
            {
                SessionId = request.SessionId
            };

            _context.Customers.Add(customer);
        }

        var orderItems = new List<OrderItem>();

        foreach (var item in request.OrderItems)
        {
            var product = await _context.Products
                .SingleOrDefaultAsync(p =>
                    p.Id == item.ProductId,
                    cancellationToken);

            Guard.Against.NotFound(
                item.ProductId,
                product);

            var ingredientModifications = new List<OrderItemIngredientModification>();
            var optionSelections = new List<OrderItemOptionSelection>();

            decimal extraCosts = 0m;
            decimal optionCosts = 0m;

            foreach (var modification in item.IngredientModifications)
            {
                decimal? extraPrice = null;

                var ingredient = await _context.Ingredients
                   .SingleOrDefaultAsync(i => i.Id == modification.IngredientId, cancellationToken);

                if (modification.ModificationType == ModificationType.Added)
                {
                    extraPrice = ingredient!.ExtraPrice;

                    if (extraPrice.HasValue)
                    {
                        extraCosts += extraPrice.Value;
                    }
                }

                ingredientModifications.Add(new OrderItemIngredientModification
                {
                    IngredientId = modification.IngredientId,
                    ModificationType = modification.ModificationType,
                    Ingredient = ingredient!,
                    ExtraPrice = extraPrice
                });
            }

            ProductVariant? variant = null;
            decimal basePrice = product.Price;

            if (item.ProductVariantId.HasValue)
            {
                variant = await _context.ProductVariants
                    .SingleOrDefaultAsync(v => v.Id == item.ProductVariantId.Value, cancellationToken);
                Guard.Against.NotFound(item.ProductVariantId.Value, variant);
                basePrice = variant!.BasePrice;
            }

            foreach (var selection in item.OptionSelections)
            {
                var option = await _context.VariantOptions
                    .SingleOrDefaultAsync(o => o.Id == selection.VariantOptionId, cancellationToken);
                Guard.Against.NotFound(selection.VariantOptionId, option);
                optionCosts += option!.PriceAdjustment;

                optionSelections.Add(new OrderItemOptionSelection
                {
                    VariantOptionId = option.Id,
                    VariantOption = option,
                    PriceAdjustment = option.PriceAdjustment
                });
            }

            var orderItem = new OrderItem
            {
                ProductId = product.Id,
                ProductVariantId = variant?.Id,
                ProductVariant = variant,
                Quantity = item.Quantity,
                UnitPrice = basePrice + optionCosts + extraCosts,
                IngredientModifications = ingredientModifications,
                OptionSelections = optionSelections
            };

            orderItems.Add(orderItem);
        }

        decimal totalPrice = orderItems.Sum(i => i.UnitPrice * i.Quantity);

        Voucher? voucher = null;
        if (!string.IsNullOrWhiteSpace(request.VoucherCode))
        {
            voucher = await _context.Vouchers
                .SingleOrDefaultAsync(v => v.Code == request.VoucherCode, cancellationToken);

            if (voucher != null)
            {
                var discounted = voucher.ApplyDiscount(totalPrice);
                if (discounted != totalPrice)
                {
                    totalPrice = discounted;
                    voucher.IsUsed = true;
                }
            }
        }

        var order = new Order
        {
            Customer = customer,
            OrderItems = orderItems,
            Voucher = voucher,
            TotalPrice = totalPrice,
        };

        order.AddCreatedEvent();

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Order {OrderId} created for session {SessionId} abd customer {CustomerId}",
            order.Id,
            request.SessionId,
            customer.Id);

        return order.Id;
    }
}
