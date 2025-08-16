using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Entities.Orders;

public class OrderItem : BaseAuditableEntity
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }

    public bool IsVeggie { get; set; }

    public PortionSize PortionSize { get; set; } = PortionSize.Normal;

    public ICollection<OrderItemIngredientModification> IngredientModifications { get; set; } = new List<OrderItemIngredientModification>();

    /// <summary>
    /// Calculates the final unit price of this order item based on
    /// <see cref="IsVeggie"/> and <see cref="PortionSize"/> adjustments.
    /// </summary>
    /// <returns>The price after all adjustments.</returns>
    public decimal  CalculateFinalPrice()
    {
        decimal price = UnitPrice;

        if (IsVeggie)
        {
            price -= 1m;
        }

        price += PortionSize switch
        {
            PortionSize.Small => -1m,
            PortionSize.Large => 1m,
            PortionSize.ExtraLarge => 2m,
            _ => 0m,
        };

        return price;
    }
}
