namespace HerrBiggie.Application.Admin.Orders.Dtos
{
    public record OrderDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string? CusomerNote {  get; set; }
        public required string Status { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public DateTimeOffset? LastModified { get; set; }
        public required List<OrderItemDto> Items { get; set; }
    }
}
