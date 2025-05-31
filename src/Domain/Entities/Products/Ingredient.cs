using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HerrBiggie.Domain.Entities.Products;

public class Ingredient : BaseAuditableEntity
{
    public string Name { get; set; } = null!;

    public decimal? ExtraPrice { get; set; } 
}
