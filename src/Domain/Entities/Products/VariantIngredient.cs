namespace HerrBiggie.Domain.Entities.Products;

public class VariantIngredient : BaseAuditableEntity
{
    public int ProductVariantId { get; set; }
    public ProductVariant ProductVariant { get; set; } = null!;

    public int IngredientId { get; set; }
    public Ingredient Ingredient { get; set; } = null!;

    public bool IsDefault { get; set; } = true;
}
