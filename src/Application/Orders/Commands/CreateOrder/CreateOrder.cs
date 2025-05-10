using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Domain.Entities.Users;

namespace HerrBiggie.Application.Orders.Commands.CreateOrder;

public record CreateOrderCommand : IRequest<int>
{
    public string SessionId { get; init; } = default!;

    public List<CreateOrderItemDto> Items { get; init; } = new();
}

public record CreateOrderItemDto
{
    public int ProductId { get; init; }
    public int Quantity { get; init; }
}


public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, int>
{
    private readonly IApplicationDbContext _context;

    public CreateOrderCommandHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<int> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        var customer = await _context.Customers
            .FirstOrDefaultAsync(c => c.SessionId == request.SessionId, cancellationToken);

        if (customer == null)
        {
            customer = new Customer
            {
                SessionId = request.SessionId
            };

            _context.Customers.Add(customer);
        }

        var orderItems = new List<OrderItem>();

        foreach (var item in request.Items)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == item.ProductId, cancellationToken);

            if (product == null)
            {
                throw new NotFoundException(nameof(Product), item.ProductId.ToString());
            }

            var orderItem = new OrderItem
            {
                ProductId = product.Id,
                Quantity = item.Quantity,
                UnitPrice = product.Price,
            };

            orderItems.Add(orderItem);
        }

        var order = new Order
        {
            Customer = customer,
            OrderItems = orderItems,
            TotalPrice = orderItems.Sum(i => i.UnitPrice * i.Quantity),
        };

        _context.Orders.Add(order);

        await _context.SaveChangesAsync(cancellationToken);

        return order.Id;
    }
}
