namespace HerrBiggie.Web.Dtos.Order;

public record OrderDto
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public required string Status { get; set; }
    public decimal TotalPrice { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? LastModified { get; set; }
    public required List<OrderItemDto> Items { get; set; }

    public class OrderItemDto
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public required List<IngredientModificationDto> Modifications { get; set; }
    }

    public class IngredientModificationDto
    {
        public int Id { get; set; }
        public required string Type { get; set; }
        public required string Name { get; set; }
        public decimal? ExtraPrice { get; set; }
    }
}
