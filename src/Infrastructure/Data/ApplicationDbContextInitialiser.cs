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
        var kitchenRole = new IdentityRole(Roles.Kitchen);

        if (_roleManager.Roles.All(r => r.Name != administratorRole.Name))
        {
            await _roleManager.CreateAsync(administratorRole);
        }

        if (_roleManager.Roles.All(r => r.Name != kitchenRole.Name))
        {
            await _roleManager.CreateAsync(kitchenRole);
        }

        // Default users
        var administrator = new ApplicationUser { UserName = "administrator@localhost", Email = "administrator@localhost" };
        var kitchen = new ApplicationUser { UserName = "kitchen@herrBeggie", Email = "kitchen@herrBeggie.com" };

        if (_userManager.Users.All(u => u.UserName != administrator.UserName))
        {
            await _userManager.CreateAsync(administrator, "Administrator1!");
            if (!string.IsNullOrWhiteSpace(administratorRole.Name))
            {
                await _userManager.AddToRolesAsync(administrator, new [] { administratorRole.Name });
            }
        }

        if (_userManager.Users.All(u => u.UserName != kitchen.UserName))
        {
            await _userManager.CreateAsync(kitchen, "Kitchen1!");
            if (!string.IsNullOrWhiteSpace(kitchenRole.Name))
            {
                await _userManager.AddToRolesAsync(kitchen, new[] { kitchenRole.Name });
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
                var categoryDoener = new Category { Name = "doner" };
                var categoryDrinks = new Category { Name = "getranke" };

                var ingredientFleisch = new Ingredient { Name = "Fleisch" };
                var ingredientSalat = new Ingredient { Name = "Salat" };
                var ingredientTomaten = new Ingredient { Name = "Tomaten" };
                var ingredientZwiebeln = new Ingredient { Name = "Zwiebeln" };
                var ingredientKnoblauchsauce = new Ingredient { Name = "Knoblauchsauce" };
                var ingredientKraeutersauce = new Ingredient { Name = "Kräutersauce" };
                var ingredientScharfeSosse = new Ingredient { Name = "Scharfe Sauce" };
                var ingredientExtraKaease = new Ingredient { Name = "Extra Käse", ExtraPrice = 1.00m };
                var ingredientExtraFleisch = new Ingredient { Name = "Extra Fleisch", ExtraPrice = 2.00m };

                var doenerClassic = new Product
                {
                    Name = "Döner Classic",
                    Description = "Unser traditioneller Döner mit frischem Gemüse und hausgemachter Sauce.",
                    Price = 6,
                    Category = categoryDoener,
                    ImageUrl = "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop"
                };

                var doenerVegan = new Product
                {
                    Name = "Veganer Döner",
                    Description = "Pflanzliche Alternative mit Falafel und extra Gemüse.",
                    Price = 7,
                    Category = categoryDoener,
                    ImageUrl = "https://images.unsplash.com/photo-1570461226513-e08b58a52c53?q=80&w=2674&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                };

                var doenerBox = new Product
                {
                    Name = "Döner Box",
                    Description = "Döner Fleisch mit Pommes und Sauce in einer praktischen Box.",
                    Price = 6,
                    Category = categoryDoener,
                    ImageUrl = "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?q=80&w=2574&auto=format&fit=crop"
                };

                var cola = new Product
                {
                    Name = "Cola",
                    Description = "Erfrischendes Cola Getränk, 0.5L.",
                    Price = 2,
                    Category = categoryDrinks,
                    ImageUrl = "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2574&auto=format&fit=crop"
                };

                var productAyran = new Product
                {
                    Name = "Ayran",
                    Description = "Erfrischendes Joghurtgetränk.",
                    Price = 1.50m,
                    Category = categoryDrinks,
                    ImageUrl = "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=1965&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                };

                var productIngredients = new List<ProductIngredient>
                {
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientFleisch},
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientSalat},
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientTomaten},
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientZwiebeln},
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientKnoblauchsauce },
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientKraeutersauce },
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientScharfeSosse },
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientExtraKaease, IsDefault = false },
                    new ProductIngredient { Product = doenerClassic, Ingredient = ingredientExtraFleisch, IsDefault = false },
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientSalat},
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientTomaten},
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientZwiebeln},
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientKnoblauchsauce},
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientKraeutersauce },
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientScharfeSosse },
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientExtraKaease, IsDefault = false },
                    new ProductIngredient { Product = doenerVegan, Ingredient = ingredientExtraFleisch, IsDefault = false },
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientFleisch},
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientKnoblauchsauce },
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientKraeutersauce },
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientScharfeSosse },
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientExtraKaease, IsDefault = false },
                    new ProductIngredient { Product = doenerBox, Ingredient = ingredientExtraFleisch, IsDefault = false },
                };

                _context.Categories.AddRange(categoryDoener, categoryDrinks);
                _context.Products.AddRange(doenerClassic, doenerVegan, doenerBox, cola, productAyran);
                _context.Ingredients.AddRange(
                    ingredientFleisch,
                    ingredientSalat,
                    ingredientTomaten,
                    ingredientZwiebeln,
                    ingredientKnoblauchsauce,
                    ingredientKraeutersauce,
                    ingredientScharfeSosse,
                    ingredientExtraKaease,
                    ingredientExtraFleisch
                );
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
