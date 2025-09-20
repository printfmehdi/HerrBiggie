using HerrBiggie.Domain.Constants;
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

    public ApplicationDbContextInitialiser(
        ILogger<ApplicationDbContextInitialiser> logger,
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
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

        // Seed products
        await TrySeedProductsAsync();
    }

    public async Task TrySeedProductsAsync()
    {
        if (await _context.Products.AsNoTracking().AnyAsync())
            return;

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            var categoriesByName = await EnsureCategoriesAsync();
            var ingredientsByName = await EnsureIngredientsAsync();

            var productsToEnsure = BuildProducts(
                categoriesByName,
                ingredientsByName);

            await UpsertProductsAsync(productsToEnsure);

            await transaction.CommitAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding products.");
            await transaction.RollbackAsync();
            throw;
        }
    }

    private async Task<Dictionary<string, Category>> EnsureCategoriesAsync()
    {
        var categoryNames = new[]
        {
            "Fladenbrot", "Dürüm", "Box", "Pommes & Co", "Salate", "Getränke"
        };

        var existing = await _context.Categories
            .Where(c => categoryNames.Contains(c.Name))
            .ToListAsync();

        var dict = existing.ToDictionary(c => c.Name);

        foreach (var name in categoryNames)
        {
            if (!dict.ContainsKey(name))
            {
                var created = new Category { Name = name };
                _context.Categories.Add(created);
                dict[name] = created;
            }
        }

        await _context.SaveChangesAsync();

        return dict;
    }

    private async Task<Dictionary<string, Ingredient>> EnsureIngredientsAsync()
    {
        var ingredientNames = new[]
        {
            "Hackfleisch-Drehspieß", "Kichererbsen (Nohut)", "Hirtenkäse", "Schmelzkäse",
            "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce", "Joghurt Sauce",
            "Ketchup", "Mayonnaise", "Curry Sauce", "Süß-Sauer Sauce",
            "Ananas", "Jalapenos", "Peperoni", "Pommes"
        };

        var existing = await _context.Ingredients
            .Where(i => ingredientNames.Contains(i.Name))
            .ToListAsync();

        var dict = existing.ToDictionary(i => i.Name);

        foreach (var name in ingredientNames)
        {
            if (!dict.ContainsKey(name))
            {
                var created = new Ingredient { Name = name };
                _context.Ingredients.Add(created);
                dict[name] = created;
            }
        }

        await _context.SaveChangesAsync();
        return dict;
    }

    private List<Product> BuildProducts(
        Dictionary<string, Category> categoriesByName,
        Dictionary<string, Ingredient> ingredientsByName)
    {
        Product MakeProduct(Category category, string name, string desc, decimal price, string imageUrl)
            => new Product
            {
                Name = name,
                Description = desc,
                Price = price,
                IsAvailable = true,
                CategoryId = category.Id,
                Category = category,
                ImageUrl = imageUrl,
                ProductIngredients = new List<ProductIngredient>()
            };

        void AttachDefaults(Product product, IEnumerable<string> ingredientNames)
        {
            foreach (var n in ingredientNames)
            {
                if (!ingredientsByName.TryGetValue(n, out var ing))
                    continue;

                product.ProductIngredients.Add(new ProductIngredient
                {
                    IngredientId = ing.Id,
                    Ingredient = ing,
                    IsDefault = true
                });
            }
        }

        void AddProducts(
            string categoryName,
            (string Name, string Desc, decimal Price, string[] Defaults)[] defs,
            string defaultImage,
            List<Product> sink)
        {
            var category = categoriesByName[categoryName];

            foreach (var d in defs)
            {
                var p = MakeProduct(category, d.Name, d.Desc, d.Price, defaultImage);
                AttachDefaults(p, d.Defaults);
                sink.Add(p);
            }
        }

        var imgDuerum = "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=1600&auto=format&fit=crop";
        var imgDoener = "https://images.unsplash.com/photo-1638537125835-82acb38d3531?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
        var imgMeatBox = "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop";
        var imgFries = "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?q=80&w=1600&auto=format&fit=crop";
        var imgCola = "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=1600&auto=format&fit=crop";
        var imgAyran = "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=1600&auto=format&fit=crop";

        var standardItems = new (string Name, string Desc, decimal Price, string[] Defaults)[]
        {
        ("Klassik",              "Hackfleisch-Drehspieß, Salat, Soße",                                   6.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Spezial",              "Hackfleisch-Drehspieß, Salat, Soße, Hirtenkäse",                       7.00m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Hirtenkäse","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Hawaii",               "Hackfleisch-Drehspieß, Salat, Soße, Ananas",                           7.00m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Ananas","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Cheese",               "Hackfleisch-Drehspieß, Salat, Soße, Schmelzkäse",                      7.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Schmelzkäse","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Chilli Cheese",        "Hackfleisch-Drehspieß, Salat, Soße, Jalapenos, Schmelzkäse",           7.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Jalapenos","Schmelzkäse","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Potato",               "Hackfleisch-Drehspieß, Soße, Pommes",                                  6.50m, new[]{"Hackfleisch-Drehspieß","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Potato Klassik",       "Hackfleisch-Drehspieß, Salat, Soße, Pommes",                           7.00m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Potato Spezial",       "Hackfleisch-Drehspieß, Salat, Soße, Hirtenkäse, Pommes",               7.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Hirtenkäse","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Potato Hawaii",        "Hackfleisch-Drehspieß, Salat, Soße, Ananas, Pommes",                   7.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Ananas","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Cheese Potato",        "Hackfleisch-Drehspieß, Salat, Soße, Schmelzkäse, Pommes",              7.50m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Schmelzkäse","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Chilli Cheese Potato", "Hackfleisch-Drehspieß, Salat, Soße, Jalapenos, Schmelzkäse, Pommes",   8.00m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Jalapenos","Schmelzkäse","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        };

        var boxItems = new (string Name, string Desc, decimal Price, string[] Defaults)[]
        {
        ("Fleisch Portion", "Hackfleisch-Drehspieß mit Soße",                           10.00m, new[]{"Hackfleisch-Drehspieß","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Box Klassik",     "Hackfleisch-Drehspieß, Pommes, Salat, Soße",                5.00m, new[]{"Hackfleisch-Drehspieß","Pommes","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Box Potato",      "Hackfleisch-Drehspieß, Pommes, Soße",                       5.00m, new[]{"Hackfleisch-Drehspieß","Pommes","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Box Salat",       "Hackfleisch-Drehspieß, Salat, Soße",                        5.00m, new[]{"Hackfleisch-Drehspieß","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        ("Box Veggie",      "Kichererbsen (Nohut), Pommes, Salat, Soße",                 5.00m, new[]{"Kichererbsen (Nohut)","Pommes","Eisbergsalat","Tomaten","Gurken","Zwiebeln","Rotkraut","Knoblauchsauce","Kräutersauce","Scharfe Sauce"}),
        };

        var pommesAndDrinks = new (string Name, string Desc, decimal Price, string Image, string Category)[]
        {
        ("Cola",   "Erfrischendes Cola Getränk, 0.5L.", 2.00m, imgCola,  "Getränke"),
        ("Ayran",  "Erfrischendes Joghurtgetränk.",     1.50m, imgAyran, "Getränke"),
        ("Pommes", "Knusprige Pommes Frites.",          3.00m, imgFries, "Pommes & Co"),
        };

        var products = new List<Product>();

        AddProducts("Fladenbrot", standardItems, imgDoener, products);
        AddProducts("Dürüm", standardItems, imgDuerum, products);
        AddProducts("Box", boxItems, imgMeatBox, products);

        foreach (var d in pommesAndDrinks)
        {
            var cat = categoriesByName[d.Category];
            var p = MakeProduct(cat, d.Name, d.Desc, d.Price, d.Image);
            products.Add(p);
        }

        return products;
    }

    private async Task UpsertProductsAsync(List<Product> productsToEnsure)
    {
        var targetCategoryIds = productsToEnsure.Select(x => x.CategoryId).Distinct().ToArray();
        var targetNames = productsToEnsure.Select(x => x.Name).Distinct().ToArray();

        var existingProducts = await _context.Products
            .Where(p => targetCategoryIds.Contains(p.CategoryId) && targetNames.Contains(p.Name))
            .Include(p => p.ProductIngredients)
            .ToListAsync();

        foreach (var candidate in productsToEnsure)
        {
            var exists = existingProducts
                .FirstOrDefault(p => p.CategoryId == candidate.CategoryId && p.Name == candidate.Name);

            if (exists is null)
            {
                _context.Products.Add(candidate);
            }
            else
            {
                exists.Description = candidate.Description;
                exists.Price = candidate.Price;
                exists.ImageUrl = candidate.ImageUrl;

                exists.ProductIngredients.Clear();

                foreach (var pi in candidate.ProductIngredients)
                {
                    exists.ProductIngredients.Add(new ProductIngredient
                    {
                        IngredientId = pi.IngredientId,
                        IsDefault = pi.IsDefault
                    });
                }
            }
        }

        await _context.SaveChangesAsync();
    }
}
