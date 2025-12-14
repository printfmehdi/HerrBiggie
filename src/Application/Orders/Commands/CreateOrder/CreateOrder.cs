using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreateOrder;

public record CreateOrderCommand : IRequest<int>
{
    public string? VoucherCode { get; set; }

    public string? CustomerNote { get; init; }

    public PaymentMethod PaymentMethod { get; init; } = PaymentMethod.Cash;

    public List<CreateOrderItemDto> OrderItems { get; init; } = [];
}

public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, int>
{
    private readonly ILogger<CreateOrderCommandHandler> _logger;
    private readonly IApplicationDbContext _context;
    private readonly IUser _currentUser;

    public CreateOrderCommandHandler(
        IApplicationDbContext context,
        ILogger<CreateOrderCommandHandler> logger,
        IUser currentUser)
    {
        _logger = logger;
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<int> Handle(
        CreateOrderCommand request,
        CancellationToken cancellationToken)
    {
        var sessionId = _currentUser.SessionId ??
            throw new InvalidOperationException("Current user session ID is null.");

        _logger.LogInformation(
            "Start creating order for session {SessionId}",
            sessionId);

        var orderItems = await CreateOrderItemsAsync(
            request.OrderItems,
            cancellationToken);

        var totalPrice = CalculateTotalPrice(orderItems);

        var voucher = await ProcessVoucherAsync(
            request.VoucherCode,
            totalPrice,
            cancellationToken);

        if (voucher != null)
        {
            totalPrice = voucher.ApplyDiscount(totalPrice);
        }

        var customer = await GetOrCreateCustomerAsync(
            sessionId,
            cancellationToken);

        var order = CreateOrder(
            customer,
            orderItems,
            voucher,
            totalPrice,
            request.PaymentMethod,
            request.CustomerNote);

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Order {OrderId} created for session {SessionId} and customer {CustomerId} with payment method {PaymentMethod}",
            order.Id, sessionId, customer.Id, order.Payment.PaymentMethod);

        return order.Id;
    }

    private async Task<Customer> GetOrCreateCustomerAsync(
        string sessionId,
        CancellationToken cancellationToken)
    {
        var customer = await _context.Customers
            .SingleOrDefaultAsync(c => c.SessionId == sessionId, cancellationToken);

        if (customer == null)
        {
            customer = new Customer { SessionId = sessionId };

            _context.Customers.Add(customer);
        }

        return customer!;
    }

    private async Task<List<OrderItem>> CreateOrderItemsAsync(
        List<CreateOrderItemDto> orderItemDtos,
        CancellationToken cancellationToken)
    {
        var orderItems = new List<OrderItem>(orderItemDtos.Count);

        foreach (var itemDto in orderItemDtos)
        {
            var orderItem = await CreateOrderItemAsync(
                itemDto,
                cancellationToken);

            orderItems.Add(orderItem);
        }

        return orderItems;
    }

    private async Task<OrderItem> CreateOrderItemAsync(
        CreateOrderItemDto itemDto,
        CancellationToken cancellationToken)
    {
        var product = await GetValidatedProductAsync(
            itemDto.ProductId,
            cancellationToken);

        var ingredientModifications = await CreateIngredientModificationsAsync(
            itemDto.IngredientModifications, cancellationToken);

        var ingredientCosts = CalculateIngredientCosts(ingredientModifications);

        return new OrderItem
        {
            ProductId = product.Id,
            Quantity = itemDto.Quantity,
            UnitPrice = product.Price + ingredientCosts,
            IsVeggie = itemDto.IsVeggie,
            PortionSize = itemDto.PortionSize,
            Product = product,
            IngredientModifications = ingredientModifications
        };
    }

    private async Task<Product> GetValidatedProductAsync(
        int productId,
        CancellationToken cancellationToken)
    {
        var product = await _context.Products
            .Include(p => p.Category)
            .SingleOrDefaultAsync(p => p.Id == productId, cancellationToken);

        if (product == null)
        {
            throw new NotFoundException(
                $"Product with ID {productId} not found.",
                productId.ToString());
        }

        if (!product.IsAvailable)
        {
            throw new InvalidOperationException($"Product '{product.Name}' is currently unavailable.");
        }

        return product;
    }

    private async Task<List<OrderItemIngredientModification>> CreateIngredientModificationsAsync(
        List<IngredientModificationDto> modificationDtos,
        CancellationToken cancellationToken)
    {
        var modifications = new List<OrderItemIngredientModification>(modificationDtos.Count);

        foreach (var modificationDto in modificationDtos)
        {
            var modification = await CreateIngredientModificationAsync(
                modificationDto,
                cancellationToken);

            modifications.Add(modification);
        }

        return modifications;
    }

    private async Task<OrderItemIngredientModification> CreateIngredientModificationAsync(
        IngredientModificationDto modificationDto,
        CancellationToken cancellationToken)
    {
        var ingredient = await _context.Ingredients
            .SingleOrDefaultAsync(i => i.Id == modificationDto.IngredientId, cancellationToken);

        Guard.Against.NotFound(modificationDto.IngredientId, ingredient);

        var extraPrice = modificationDto.ModificationType == ModificationType.Added
            ? ingredient!.ExtraPrice
            : null;

        return new OrderItemIngredientModification
        {
            IngredientId = modificationDto.IngredientId,
            ModificationType = modificationDto.ModificationType,
            Ingredient = ingredient!,
            ExtraPrice = extraPrice
        };
    }

    private static decimal CalculateIngredientCosts(
        List<OrderItemIngredientModification> modifications)
    {
        return modifications
            .Where(m => m.ExtraPrice.HasValue)
            .Sum(m => m.ExtraPrice!.Value);
    }

    private static decimal CalculateTotalPrice(List<OrderItem> orderItems)
    {
        return orderItems.Sum(i => i.CalculateFinalPrice() * i.Quantity);
    }

    private async Task<Voucher?> ProcessVoucherAsync(
        string? voucherCode,
        decimal totalPrice,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(voucherCode))
        {
            return null;
        }

        var voucher = await _context.Vouchers
            .SingleOrDefaultAsync(v => v.Code == voucherCode, cancellationToken);

        if (voucher != null)
        {
            var discountedPrice = voucher.ApplyDiscount(totalPrice);

            if (discountedPrice != totalPrice)
            {
                voucher.IsUsed = true;
                return voucher;
            }
        }

        return null;
    }

    private static Order CreateOrder(
        Customer customer,
        List<OrderItem> orderItems,
        Voucher? voucher,
        decimal totalPrice,
        PaymentMethod paymentMethod,
        string? customerNote)
    {
        var order = new Order
        {
            Customer = customer,
            OrderItems = orderItems,
            Voucher = voucher,
            TotalPrice = totalPrice,
        };

        order.SetPaymentMethod(paymentMethod);
        order.SetCustomerNote(customerNote);
        order.AddCreatedEvent();

        return order;
    }
}
