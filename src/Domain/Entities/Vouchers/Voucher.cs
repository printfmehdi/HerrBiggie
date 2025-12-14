namespace HerrBiggie.Domain.Entities.Vouchers;

public class Voucher : BaseAuditableEntity
{
    public string Code { get; set; } = string.Empty;

    public decimal DiscountPercentage { get; set; }

    public DateTimeOffset? ExpiryDate { get; set; }

    public bool IsUsed { get; set; }

    public decimal ApplyDiscount(decimal total)
    {
        if (IsUsed)
        {
            return total;
        }

        if (ExpiryDate < DateTimeOffset.UtcNow)
        {
            return total;
        }

        var discount = total * DiscountPercentage / 100m;

        return total - discount;
    }
}
