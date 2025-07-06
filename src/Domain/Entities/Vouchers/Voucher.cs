using HerrBiggie.Domain.Common;

namespace HerrBiggie.Domain.Entities.Vouchers;

public class Voucher : BaseAuditableEntity
{
    public string Code { get; set; } = string.Empty;

    /// <summary>
    /// Discount percentage (0-100).
    /// </summary>
    public decimal DiscountPercentage { get; set; }

    /// <summary>
    /// Optional expiration date for the voucher.
    /// </summary>
    public DateTimeOffset? ExpiryDate { get; set; }

    /// <summary>
    /// Indicates whether the voucher was already used.
    /// </summary>
    public bool IsUsed { get; set; }

    /// <summary>
    /// Applies the voucher discount to the given total.
    /// Discount is only applied if the voucher is not used and not expired.
    /// </summary>
    public decimal ApplyDiscount(decimal total)
    {
        if (IsUsed)
        {
            return total;
        }

        if (ExpiryDate.HasValue && ExpiryDate.Value < DateTimeOffset.UtcNow)
        {
            return total;
        }

        var discount = total * DiscountPercentage / 100m;
        return total - discount;
    }
}
