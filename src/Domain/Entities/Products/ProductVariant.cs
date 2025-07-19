namespace HerrBiggie.Domain.Entities.Products;

public class ProductVariant : BaseAuditableEntity
{
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal BasePrice { get; set; }
    public string? ImageUrl { get; set; }

    public ICollection<VariantIngredient> VariantIngredients { get; set; } = new List<VariantIngredient>();
    public ICollection<VariantOptionGroup> OptionGroups { get; set; } = new List<VariantOptionGroup>();
}
