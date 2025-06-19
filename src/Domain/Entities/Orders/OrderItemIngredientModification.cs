using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Entities.Orders;

public class OrderItemIngredientModification : BaseAuditableEntity
{
    public int OrderItemId { get; set; }
    public OrderItem OrderItem { get; set; } = null!;

    public int IngredientId { get; set; }
    public Ingredient Ingredient { get; set; } = null!;

    public ModificationType ModificationType { get; set; }

    /// <summary>
    /// Optional extra price charged for this modification when ingredient was added.
    /// </summary>
    public decimal? ExtraPrice { get; set; }
}
