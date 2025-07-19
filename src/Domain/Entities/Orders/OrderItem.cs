using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Entities.Orders;

public class OrderItem : BaseAuditableEntity
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }

    public bool IsVeggie { get; set; }

    public PortionSize PortionSize { get; set; } = PortionSize.Normal;

    public ICollection<OrderItemIngredientModification> IngredientModifications { get; set; } = new List<OrderItemIngredientModification>();
}
