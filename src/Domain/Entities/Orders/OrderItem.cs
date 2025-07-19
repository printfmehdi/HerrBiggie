using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Entities.Orders;

public class OrderItem : BaseAuditableEntity
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int? ProductVariantId { get; set; }
    public ProductVariant? ProductVariant { get; set; }

    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }

    public ICollection<OrderItemIngredientModification> IngredientModifications { get; set; } = new List<OrderItemIngredientModification>();
    public ICollection<OrderItemOptionSelection> OptionSelections { get; set; } = new List<OrderItemOptionSelection>();
}
