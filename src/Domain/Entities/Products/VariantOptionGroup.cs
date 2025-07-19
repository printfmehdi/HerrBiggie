namespace HerrBiggie.Domain.Entities.Products;

public class VariantOptionGroup : BaseAuditableEntity
{
    public int ProductVariantId { get; set; }
    public ProductVariant ProductVariant { get; set; } = null!;

    public string Name { get; set; } = string.Empty;

    public ICollection<VariantOption> Options { get; set; } = new List<VariantOption>();
}
