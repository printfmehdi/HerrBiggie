using HerrBiggie.Domain.Entities.Products;

namespace HerrBiggie.Domain.Events.Products;

public class ProductAvailabilityUpdatedEvent : BaseEvent
{
    public ProductAvailabilityUpdatedEvent(Product product)
    {
        Product = product;
    }

    public Product Product { get; }
}
