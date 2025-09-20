namespace HerrBiggie.Application.Admin.Orders.Dtos
{
    public record OrderDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string? CustomerNote { get; set; }
        public required string Status { get; set; }
        public required string PaymentStatus { get; set; }
        public required string PaymentMethod { get; set; }
        public DateTimeOffset? PaidAt { get; set; }
        public string? PaymentFailureCode { get; set; }
        public string? PaymentFailureMessage { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTimeOffset CreatedAt { get; set; }
        public DateTimeOffset? LastModified { get; set; }
        public required List<OrderItemDto> Items { get; set; }
    }
}
