using HerrBiggie.Domain.Constants;
using HerrBiggie.Domain.Entities;
using HerrBiggie.Domain.Entities.Products;
using HerrBiggie.Infrastructure.Identity;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace HerrBiggie.Infrastructure.Data;

public static class InitialiserExtensions
{
    public static async Task InitialiseDatabaseAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();

        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();

        await initialiser.InitialiseAsync();

        await initialiser.SeedAsync();
    }
}

public class ApplicationDbContextInitialiser
{
    private readonly ILogger<ApplicationDbContextInitialiser> _logger;
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;

    public ApplicationDbContextInitialiser(ILogger<ApplicationDbContextInitialiser> logger, ApplicationDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        _logger = logger;
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
    }

    public async Task InitialiseAsync()
    {
        try
        {
            await _context.Database.MigrateAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while initialising the database.");
            throw;
        }
    }

    public async Task SeedAsync()
    {
        try
        {
            await TrySeedAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }

    public async Task TrySeedAsync()
    {
        // Default roles
        var administratorRole = new IdentityRole(Roles.Administrator);

        if (_roleManager.Roles.All(r => r.Name != administratorRole.Name))
        {
            await _roleManager.CreateAsync(administratorRole);
        }

        // Default users
        var administrator = new ApplicationUser { UserName = "administrator@localhost", Email = "administrator@localhost" };

        if (_userManager.Users.All(u => u.UserName != administrator.UserName))
        {
            await _userManager.CreateAsync(administrator, "Administrator1!");
            if (!string.IsNullOrWhiteSpace(administratorRole.Name))
            {
                await _userManager.AddToRolesAsync(administrator, new [] { administratorRole.Name });
            }
        }

        // Default data
        // Seed, if necessary
        if (!_context.TodoLists.Any())
        {
            _context.TodoLists.Add(new TodoList
            {
                Title = "Todo List",
                Items =
                {
                    new TodoItem { Title = "Make a todo list 📃" },
                    new TodoItem { Title = "Check off the first item ✅" },
                    new TodoItem { Title = "Realise you've already done two things on the list! 🤯"},
                    new TodoItem { Title = "Reward yourself with a nice, long nap 🏆" },
                }
            });

            await _context.SaveChangesAsync();
        }

        // Seed products
        await TrySeedProductsAsync();
    }

    private async Task TrySeedProductsAsync()
    {
        try
        {
            if (!_context.Products.Any())
            {
                var categoryDoener = new Category { Name = "Döner" };
                var categoryDrinks = new Category { Name = "Getränke" };

                var ingredientZwiebeln = new Ingredient { Name = "Zwiebeln" };
                var ingredientTomaten = new Ingredient { Name = "Tomaten" };
                var ingredientSalat = new Ingredient { Name = "Salat" };
                var ingredientSosse = new Ingredient { Name = "Soße" };

                var productDoener = new Product
                {
                    Name = "Döner Classic",
                    Description = "Leckerer Döner mit frischem Salat und Soße.",
                    Price = 6.50m,
                    Category = categoryDoener // 👉 Navigation Property setzen!
                };

                var productAyran = new Product
                {
                    Name = "Ayran",
                    Description = "Erfrischendes Joghurtgetränk.",
                    Price = 1.50m,
                    Category = categoryDrinks
                };

                var productIngredients = new List<ProductIngredient>
                    {
                        new ProductIngredient { Product = productDoener, Ingredient = ingredientZwiebeln, IsDefault = true },
                        new ProductIngredient { Product = productDoener, Ingredient = ingredientTomaten, IsDefault = true },
                        new ProductIngredient { Product = productDoener, Ingredient = ingredientSalat, IsDefault = true },
                        new ProductIngredient { Product = productDoener, Ingredient = ingredientSosse, IsDefault = true },
                    };

                _context.Categories.AddRange(categoryDoener, categoryDrinks);
                _context.Ingredients.AddRange(ingredientZwiebeln, ingredientTomaten, ingredientSalat, ingredientSosse);
                _context.Products.AddRange(productDoener, productAyran);
                _context.ProductIngredients.AddRange(productIngredients);

                await _context.SaveChangesAsync();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding products.");

            throw;
        }
    }
}
