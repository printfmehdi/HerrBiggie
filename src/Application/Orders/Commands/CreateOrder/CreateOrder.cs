using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreateOrder;

public record CreateOrderCommand : IRequest<int>
{
    public required string SessionId { get; set; }

    public string? VoucherCode { get; set; }

    public string? CustomerNote { get; init; }

    public PaymentMethod PaymentMethod { get; init; } = PaymentMethod.Cash;

    public List<CreateOrderItemDto> OrderItems { get; init; } = [];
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
        _logger.LogInformation(
            "Start creating order for session {SessionId}",
            request.SessionId);

        var customer = await _context
            .Customers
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

        var orderItems = new List<OrderItem>(request.OrderItems.Count);

        foreach (var item in request.OrderItems)
        {
            var product = await _context
                .Products
                .Include(p => p.Category)
                .SingleOrDefaultAsync(p =>
                    p.Id == item.ProductId,
                    cancellationToken);

            if (product == null)
            {
                throw new NotFoundException(
                    $"{nameof(CreateOrder)} Product with ID {item.ProductId} not found.",
                    item.ProductId.ToString());
            }

            if (!product!.IsAvailable)
            {
                throw new InvalidOperationException($"Product '{product.Name}' is currently unavailable.");
            }

            var ingredientModifications = new List<OrderItemIngredientModification>(item.IngredientModifications.Count);

            decimal ingredientCosts = 0m;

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
                        ingredientCosts += extraPrice.Value;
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

            var orderItem = new OrderItem
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                UnitPrice = product.Price + ingredientCosts,
                IsVeggie = item.IsVeggie,
                PortionSize = item.PortionSize,
                Product = product,
                IngredientModifications = ingredientModifications
            };

            orderItems.Add(orderItem);
        }

        decimal totalPrice = orderItems.Sum(i => i.CalculateFinalPrice() * i.Quantity);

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

        order.SetPaymentMethod(request.PaymentMethod);

        order.SetCustomerNote(request.CustomerNote);

        order.AddCreatedEvent();

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Order {OrderId} created for session {SessionId} and customer {CustomerId} with payment method {PaymentMethod}",
            order.Id,
            request.SessionId,
            customer.Id,
            order.Payment.PaymentMethod);

        return order.Id;
    }
}
