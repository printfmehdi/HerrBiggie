using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HerrBiggie.Domain.Entities.Products;

public class Product : BaseAuditableEntity
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Price { get; set; }

    public string? ImageUrl { get; set; }


    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
}
