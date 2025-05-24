using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Application.Orders.Dtos;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Users;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Application.Orders.Commands.CreateOrder;

public record CreateOrderCommand : IRequest<int>
{
    public string SessionId { get; init; } = default!;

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
        _logger.LogInformation(
            "Creating order for session {SessionId}",
            request.SessionId);

        if (request.OrderItems.Count == 0)
        {
            _logger.LogWarning(
                "No order items provided for session {SessionId}",
                request.SessionId);

            return 0;
        }

        var customer = await _context.Customers
            .FirstOrDefaultAsync(c =>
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
                .FirstOrDefaultAsync(p =>
                    p.Id == item.ProductId,
                    cancellationToken);

            Guard.Against.NotFound(
                item.ProductId,
                product);

            var orderItem = new OrderItem
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                UnitPrice = product.Price,
                IngredientModifications = item.IngredientModifications.Select(mod => new OrderItemIngredientModification
                {
                    IngredientId = mod.IngredientId,
                    ModificationType = mod.ModificationType
                }).ToList()
            };

            orderItems.Add(orderItem);
        }

        var order = new Order
        {
            Customer = customer,
            OrderItems = orderItems,
            TotalPrice = orderItems.Sum(i => i.UnitPrice * i.Quantity),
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
