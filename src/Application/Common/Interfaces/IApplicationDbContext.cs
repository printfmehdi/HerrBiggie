using HerrBiggie.Domain.Entities;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;

namespace HerrBiggie.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<TodoList> TodoLists { get; }

    DbSet<TodoItem> TodoItems { get; }

    DbSet<Product> Products { get; }

    DbSet<Customer> Customers { get; }

    DbSet<Order> Orders { get; }

    DbSet<OrderItem> OrderItems { get; }

    DbSet<OrderPayment> OrderPayments { get; }

    DbSet<Ingredient> Ingredients { get; }

    DbSet<ProductIngredient> ProductIngredients { get; }

    DbSet<OrderItemIngredientModification> OrderItemIngredientModifications { get; }

    DbSet<Category> Categories { get; }

    DbSet<Voucher> Vouchers { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
