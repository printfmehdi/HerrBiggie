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

        // Seed products
        await TrySeedProductsAsync();
    }

    private async Task TrySeedProductsAsync()
    {
        try
        {
            if (_context.Products.Any())
                return;

            var catFladenbrot = new Category { Name = "Fladenbrot" };
            var catDuerum = new Category { Name = "Dürüm" };
            var catBox = new Category { Name = "Box" };
            var catPommes = new Category { Name = "Pommes & Co" };
            var catSalate = new Category { Name = "Salate" };
            var catDrinks = new Category { Name = "Getränke" };

            _context.Categories.AddRange(catFladenbrot, catDuerum, catBox, catPommes, catSalate, catDrinks);

            var allIngredients = new List<Ingredient>
            {
                new Ingredient { Name = "Hackfleisch-Drehspieß" },
                new Ingredient { Name = "Kichererbsen (Nohut)" },
                new Ingredient { Name = "Hirtenkäse" },
                new Ingredient { Name = "Schmelzkäse" },

                new Ingredient { Name = "Eisbergsalat" },
                new Ingredient { Name = "Tomaten" },
                new Ingredient { Name = "Gurken" },
                new Ingredient { Name = "Zwiebeln" },
                new Ingredient { Name = "Rotkraut" },

                new Ingredient { Name = "Knoblauchsauce" },
                new Ingredient { Name = "Kräutersauce" },
                new Ingredient { Name = "Scharfe Sauce" },
                new Ingredient { Name = "Joghurt Sauce" },
                new Ingredient { Name = "Ketchup" },
                new Ingredient { Name = "Mayonnaise" },
                new Ingredient { Name = "Curry Sauce" },
                new Ingredient { Name = "Süß-Sauer Sauce" },

                new Ingredient { Name = "Ananas" },
                new Ingredient { Name = "Jalapenos" },
                new Ingredient { Name = "Peperoni" },
                new Ingredient { Name = "Pommes"},
            };

            _context.Ingredients.AddRange(allIngredients);
            await _context.SaveChangesAsync();

            var fladenbrotProducts = SeedStandardProducts(catFladenbrot, allIngredients);
            var duruemProducts = SeedStandardProducts(catDuerum, allIngredients);
            var boxProducts = SeedBoxProducts(catBox, allIngredients);
            var drinksAndPommesProducts = SeedPommesAndDrinks(catPommes, catDrinks);

            await _context.Products.AddRangeAsync(fladenbrotProducts);
            await _context.Products.AddRangeAsync(duruemProducts);
            await _context.Products.AddRangeAsync(boxProducts);
            await _context.Products.AddRangeAsync(drinksAndPommesProducts);

            await _context.SaveChangesAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding products.");

            throw;
        }
    }

    private List<Product> SeedStandardProducts(
        Category category,
        List<Ingredient> allIngredients)
    {
        var products = new List<Product>();

        Ingredient Ing(string name) => allIngredients.First(i => i.Name == name);

        Product Create(string name, string desc, decimal price, string imageUrl, params string[] defaults)
        {
            var p = new Product
            {
                Name = name,
                Description = desc,
                Price = price,
                Category = category,
                ImageUrl = imageUrl
            };

            foreach (var d in defaults)
            {
                p.ProductIngredients.Add(new ProductIngredient
                {
                    Product = p,
                    Ingredient = Ing(d),
                    IsDefault = true
                });
            }
            return p;
        }

        #region : Products

        products.Add(Create(
            "Klassik",
            "Hackfleisch-Drehspieß, Salat, Soße",
            6.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Spezial",
            "Hackfleisch-Drehspieß, Salat, Soße, Hirtenkäse",
            7.00m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Hirtenkäse", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Hawaii",
            "Hackfleisch-Drehspieß, Salat, Soße, Ananas",
            7.00m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Ananas", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Cheese",
            "Hackfleisch-Drehspieß, Salat, Soße, Schmelzkäse",
            7.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Schmelzkäse", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Chilli Cheese",
            "Hackfleisch-Drehspieß, Salat, Soße, Jalapenos, Schmelzkäse",
            7.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Jalapenos", "Schmelzkäse", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
           "Potato",
           "Hackfleisch-Drehspieß, Soße, Pommes",
           6.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
           "Hackfleisch-Drehspieß", "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Potato Klassik",
            "Hackfleisch-Drehspieß, Salat, Soße, Pommes",
            7.00m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Potato Spezial",
            "Hackfleisch-Drehspieß, Salat, Soße, Hirtenkäse, Pommes",
            7.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Hirtenkäse", "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Potato Hawaii",
            "Hackfleisch-Drehspieß, Salat, Soße, Ananas, Pommes",
            7.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Ananas", "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Cheese Potato",
            "Hackfleisch-Drehspieß, Salat, Soße, Schmelzkäse, Pommes",
            7.50m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Schmelzkäse", "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Chilli Cheese Potato",
            "Hackfleisch-Drehspieß, Salat, Soße, Jalapenos, Schmelzkäse, Pommes",
            8.00m,
            "https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop",
            "Hackfleisch-Drehspieß", "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Jalapenos", "Schmelzkäse", "Pommes", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        #endregion

        return products;
    }

    private List<Product> SeedBoxProducts(
        Category catBox,
        List<Ingredient> allIngredients)
    {
        var products = new List<Product>();

        Ingredient Ing(string name) => allIngredients.First(i => i.Name == name);

        Product Create(string name, string desc, decimal price, string imageUrl, params string[] defaults)
        {
            var p = new Product
            {
                Name = name,
                Description = desc,
                Price = price,
                Category = catBox,
                ImageUrl = imageUrl
            };

            foreach (var d in defaults)
            {
                p.ProductIngredients.Add(new ProductIngredient
                {
                    Product = p,
                    Ingredient = Ing(d),
                    IsDefault = true
                });
            }
            return p;
        }

        products.Add(Create(
            "Fleisch Portion",
            "Hackfleisch-Drehspieß mit Soße",
            10.00m,
            "https://unsplash.com/de/fotos/brauner-holzpfosten-mit-feuer-tagsuber-eDTqOGCdtCw",
            "Hackfleisch-Drehspieß", "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Box Klassik",
            "Hackfleisch-Drehspieß, Pommes, Salat, Soße",
            5.00m,
            "https://unsplash.com/de/fotos/brauner-holzpfosten-mit-feuer-tagsuber-eDTqOGCdtCw",
            "Hackfleisch-Drehspieß", "Pommes",
            "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Box Potato",
            "Hackfleisch-Drehspieß, Pommes, Soße",
            5.00m,
            "https://unsplash.com/de/fotos/brauner-holzpfosten-mit-feuer-tagsuber-eDTqOGCdtCw",
            "Hackfleisch-Drehspieß", "Pommes",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Box Salat",
            "Hackfleisch-Drehspieß, Salat, Soße",
            5.00m,
            "https://unsplash.com/de/fotos/brauner-holzpfosten-mit-feuer-tagsuber-eDTqOGCdtCw",
            "Hackfleisch-Drehspieß",
            "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        products.Add(Create(
            "Box Veggie",
            "Kichererbsen (Nohut), Pommes, Salat, Soße",
            5.00m,
            "https://unsplash.com/de/fotos/brauner-holzpfosten-mit-feuer-tagsuber-eDTqOGCdtCw",
            "Kichererbsen (Nohut)", "Pommes",
            "Eisbergsalat", "Tomaten", "Gurken", "Zwiebeln", "Rotkraut",
            "Knoblauchsauce", "Kräutersauce", "Scharfe Sauce"
        ));

        return products;
    }

    private List<Product> SeedPommesAndDrinks(
        Category catPommes,
        Category catDrinks)
    {
        var products = new List<Product>();

        var cola = new Product
        {
            Name = "Cola",
            Description = "Erfrischendes Cola Getränk, 0.5L.",
            Price = 2,
            Category = catDrinks,
            ImageUrl = "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2574&auto=format&fit=crop"
        };
        products.Add(cola);

        var productAyran = new Product
        {
            Name = "Ayran",
            Description = "Erfrischendes Joghurtgetränk.",
            Price = 1.50m,
            Category = catDrinks,
            ImageUrl = "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=1965&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        };
        products.Add(productAyran);

        var productPommes = new Product
        {
            Name = "Pommes",
            Description = "Erfrischendes Joghurtgetränk.",
            Price = 3m,
            Category = catPommes,
            ImageUrl = "https://unsplash.com/de/fotos/ein-stapel-pommes-frites-auf-einem-tisch-6rqOm32oHvo"
        };
        products.Add(productPommes);

        return products;
    }
}
