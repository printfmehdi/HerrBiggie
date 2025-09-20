using FluentAssertions;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Enums;
using NUnit.Framework;

namespace HerrBiggie.Domain.UnitTests.Orders;

public class OrderItemTests
{
    [Test]
    public void CalculateFinalPrice_VeggieDiscount()
    {
        var item = new OrderItem { UnitPrice = 5m, IsVeggie = true };

        item.CalculateFinalPrice().Should().Be(4m);
    }

    [Test]
    public void CalculateFinalPrice_PortionAdjustments()
    {
        var baseItem = new OrderItem { UnitPrice = 5m };

        baseItem.PortionSize = PortionSize.Small;
        baseItem.CalculateFinalPrice().Should().Be(4m);

        baseItem.PortionSize = PortionSize.Normal;
        baseItem.CalculateFinalPrice().Should().Be(5m);

        baseItem.PortionSize = PortionSize.Large;
        baseItem.CalculateFinalPrice().Should().Be(6m);

        baseItem.PortionSize = PortionSize.ExtraLarge;
        baseItem.CalculateFinalPrice().Should().Be(7m);
    }

    [Test]
    public void CalculateFinalPrice_CombineVeggieAndPortion()
    {
        var item = new OrderItem
        {
            UnitPrice = 5m,
            IsVeggie = true,
            PortionSize = PortionSize.Large
        };

        item.CalculateFinalPrice().Should().Be(5m);
    }
}
