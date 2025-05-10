using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Entities.Orders;

public class OrderItemIngredientModification : BaseAuditableEntity
{
    public int OrderItemId { get; set; }
    public OrderItem OrderItem { get; set; } = null!;

    public int IngredientId { get; set; }
    public Ingredient Ingredient { get; set; } = null!;

    public ModificationType ModificationType { get; set; }
}
