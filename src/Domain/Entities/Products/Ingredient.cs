namespace HerrBiggie.Domain.Entities.Products;

public class Ingredient : BaseAuditableEntity
{
    public string Name { get; set; } = null!;

    public decimal? ExtraPrice { get; set; } 
}
