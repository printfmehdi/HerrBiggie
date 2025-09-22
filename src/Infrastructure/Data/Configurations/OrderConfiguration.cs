using HerrBiggie.Domain.Entities.Orders;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HerrBiggie.Infrastructure.Data.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder
            .HasOne(o => o.Payment)
            .WithOne(p => p.Order)
            .HasForeignKey<OrderPayment>(p => p.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(o => o.Payment).AutoInclude();
    }
}
