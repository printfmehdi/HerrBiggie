namespace HerrBiggie.Domain.Entities.Products;

public class Category : BaseAuditableEntity
{
    public required string Name { get; set; }

    public string? Description { get; set; }

    public ICollection<Product> Products { get; set; } = [];
}
