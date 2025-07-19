using System.Reflection;
using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Entities;
using HerrBiggie.Domain.Entities.Orders;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Domain.Entities.Users;
using HerrBiggie.Domain.Entities.Vouchers;
using HerrBiggie.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace HerrBiggie.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>, IApplicationDbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<TodoList> TodoLists => Set<TodoList>();

    public DbSet<TodoItem> TodoItems => Set<TodoItem>();

    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<VariantIngredient> VariantIngredients => Set<VariantIngredient>();
    public DbSet<VariantOptionGroup> VariantOptionGroups => Set<VariantOptionGroup>();
    public DbSet<VariantOption> VariantOptions => Set<VariantOption>();

    public DbSet<Customer> Customers => Set<Customer>();

    public DbSet<Order> Orders => Set<Order>();

    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderItemOptionSelection> OrderItemOptionSelections => Set<OrderItemOptionSelection>();

    public DbSet<Ingredient> Ingredients => Set<Ingredient>();

    public DbSet<ProductIngredient> ProductIngredients => Set<ProductIngredient>();

    public DbSet<OrderItemIngredientModification> OrderItemIngredientModifications => Set<OrderItemIngredientModification>();

    public DbSet<Category> Categories => Set<Category>();

    public DbSet<Voucher> Vouchers => Set<Voucher>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}
