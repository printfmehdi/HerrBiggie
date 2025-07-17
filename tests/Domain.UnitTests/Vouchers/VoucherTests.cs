using FluentAssertions;
using HerrBiggie.Domain.Entities.Vouchers;
using NUnit.Framework;

namespace HerrBiggie.Domain.UnitTests.Vouchers;

public class VoucherTests
{
    [Test]
    public void ApplyDiscount_ShouldReduceTotal()
    {
        var voucher = new Voucher { DiscountPercentage = 10 };

        var result = voucher.ApplyDiscount(100m);

        result.Should().Be(90m);
    }

    [Test]
    public void ApplyDiscount_ShouldNotApplyWhenUsed()
    {
        var voucher = new Voucher { DiscountPercentage = 20, IsUsed = true };

        voucher.ApplyDiscount(50m).Should().Be(50m);
    }
}
