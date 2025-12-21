using System;
using HerrBiggie.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalFrontend", policy =>
    {
        policy.WithOrigins(
            "https://localhost:44447",
            "http://localhost:44447",
            "http://localhost:5173", // lokal
            "https://herrbiggie.netlify.app", // Netlify Frontend URL
            "https://herrbiggie-admin.netlify.app" // Netlify Frontend Admin URL
        )
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials(); // wichtig für SignalR!
    });
});

// Add services to the container.
builder.AddKeyVaultIfConfigured();
builder.AddApplicationServices();
builder.AddInfrastructureServices();
builder.AddWebServices();

builder.Services.AddSignalR();

builder.Services.AddHttpContextAccessor();

var app = builder.Build();

app.UseCors("AllowLocalFrontend");

var skipDatabaseInitialization = app.Configuration.GetValue<bool>("SkipDatabaseInitialization")
    || string.Equals(Environment.GetEnvironmentVariable("SkipDatabaseInitialization"), "true", StringComparison.OrdinalIgnoreCase);

if (string.Equals(app.Environment.EnvironmentName, "NSwag", StringComparison.OrdinalIgnoreCase))
{
    skipDatabaseInitialization = true;
}

if (!skipDatabaseInitialization)
{
    await app.InitialiseDatabaseAsync();
}
else
{
    app.Logger.LogWarning("Skipping database initialization because SkipDatabaseInitialization is enabled.");
}

app.UseHsts();

app.UseExceptionHandler(options => { });

app.Use(async (context, next) =>
{
    const string headerName = "X-Session-Id";

    context.Items["SessionId"] = context
        .Request
        .Headers[headerName]
        .FirstOrDefault();

    await next();
});

app.UseHealthChecks("/health");
//app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.UseSwaggerUi(settings =>
{
    settings.Path = "/api";
    settings.DocumentPath = "/api/specification.json";
});

app.MapRazorPages();

app.MapFallbackToFile("index.html");

app.MapHub<OrderHub>("/hubs/order");

app.MapEndpoints();

app.Run();

public partial class Program { }
