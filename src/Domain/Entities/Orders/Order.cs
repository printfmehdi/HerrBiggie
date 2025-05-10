using HerrBiggie.Domain.Entities.Users;

namespace HerrBiggie.Domain.Entities.Orders;

public class Order : BaseAuditableEntity
{
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
