using System;
using HerrBiggie.Application.Common.Interfaces;
using HerrBiggie.Domain.Constants;
using HerrBiggie.Application.Common.Interfaces.Payments;
using HerrBiggie.Infrastructure.Payments;
using HerrBiggie.Infrastructure.Payments.Options;
using Microsoft.Extensions.Options;
using HerrBiggie.Infrastructure.Data;
using HerrBiggie.Infrastructure.Data.Interceptors;
using HerrBiggie.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace Microsoft.Extensions.DependencyInjection;

public static class DependencyInjection
{
    public static void AddInfrastructureServices(this IHostApplicationBuilder builder)
    {
        var skipDbInit = string.Equals(Environment.GetEnvironmentVariable("SkipDatabaseInitialization"), "true", StringComparison.OrdinalIgnoreCase)
            || string.Equals(builder.Environment.EnvironmentName, "NSwag", StringComparison.OrdinalIgnoreCase);

        var connectionString = builder.Configuration.GetConnectionString("HerrBiggieDb");

        builder.Services.AddScoped<ISaveChangesInterceptor, AuditableEntityInterceptor>();
        builder.Services.AddScoped<ISaveChangesInterceptor, DispatchDomainEventsInterceptor>();

        if (skipDbInit)
        {
            builder.Services.AddDbContext<ApplicationDbContext>((sp, options) =>
            {
                options.AddInterceptors(sp.GetServices<ISaveChangesInterceptor>());
                options.UseInMemoryDatabase("HerrBiggie_NSwag");
            });
        }
        else
        {
            Guard.Against.Null(connectionString, message: "Connection string 'HerrBiggieDb' not found.");

            builder.Services.AddDbContext<ApplicationDbContext>((sp, options) =>
            {
                options.AddInterceptors(sp.GetServices<ISaveChangesInterceptor>());
                options.UseSqlServer(connectionString);
            });
        }


        builder.Services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<ApplicationDbContext>());

        builder.Services.AddScoped<ApplicationDbContextInitialiser>();

        builder.Services
            .AddDefaultIdentity<ApplicationUser>()
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<ApplicationDbContext>();

        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddTransient<IIdentityService, IdentityService>();

        builder.Services.Configure<PaymentOptions>(builder.Configuration.GetSection(PaymentOptions.SectionName));
        builder.Services.AddSingleton<IPaymentConfiguration>(sp => sp.GetRequiredService<IOptions<PaymentOptions>>().Value);
        builder.Services.AddSingleton<IPaymentProvider, StripePaymentProvider>();

        builder.Services.AddAuthorization(options =>
            options.AddPolicy(Policies.CanPurge, policy => policy.RequireRole(Roles.Administrator)));
    }
}
