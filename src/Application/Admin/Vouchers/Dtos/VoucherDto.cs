namespace HerrBiggie.Application.Admin.Vouchers.Dtos;

public record VoucherDto
{
    public int Id { get; set; }
    public required string Code { get; set; }
    public decimal DiscountPercentage { get; set; }
    public DateTimeOffset? ExpiryDate { get; set; }
    public bool IsUsed { get; set; }
}
