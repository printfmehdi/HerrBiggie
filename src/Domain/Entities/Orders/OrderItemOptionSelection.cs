namespace HerrBiggie.Domain.Entities.Orders;

using HerrBiggie.Domain.Entities.Products;

public class OrderItemOptionSelection : BaseAuditableEntity
{
    public int OrderItemId { get; set; }
    public OrderItem OrderItem { get; set; } = null!;

    public int VariantOptionId { get; set; }
    public VariantOption VariantOption { get; set; } = null!;

    public decimal PriceAdjustment { get; set; }
}
