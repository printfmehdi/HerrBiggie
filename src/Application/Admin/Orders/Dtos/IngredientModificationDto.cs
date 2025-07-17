namespace HerrBiggie.Application.Admin.Orders.Dtos
{
    public class IngredientModificationDto
    {
        public int Id { get; set; }
        public required string Type { get; set; }
        public required string Name { get; set; }
        public decimal? ExtraPrice { get; set; }
    }
}
