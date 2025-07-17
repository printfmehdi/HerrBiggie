namespace HerrBiggie.Application.Admin.Orders.Dtos
{
    public class OrderItemDto
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public required List<IngredientModificationDto> Modifications { get; set; }
    }
}
