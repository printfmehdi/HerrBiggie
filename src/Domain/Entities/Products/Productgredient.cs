using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HerrBiggie.Domain.Entities.Products;

public class ProductIngredient : BaseAuditableEntity
{
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int IngredientId { get; set; }
    public Ingredient Ingredient { get; set; } = null!;

    public bool IsDefault { get; set; } = true;
}
