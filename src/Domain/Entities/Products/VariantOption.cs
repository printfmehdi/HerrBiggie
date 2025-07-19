namespace HerrBiggie.Domain.Entities.Products;

public class VariantOption : BaseAuditableEntity
{
    public int VariantOptionGroupId { get; set; }
    public VariantOptionGroup VariantOptionGroup { get; set; } = null!;

    public string Name { get; set; } = string.Empty;
    public decimal PriceAdjustment { get; set; }
}
