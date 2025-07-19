using HerrBiggie.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalFrontend", policy =>
    {
        policy.WithOrigins(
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

await app.InitialiseDatabaseAsync();

app.UseHsts();

app.Use(async (context, next) =>
{
    const string headerName = "X-Session-Id";

    var sessionId = context.Request.Headers[headerName].FirstOrDefault();

    context.Items["SessionId"] = sessionId;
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

app.UseExceptionHandler(options => { });

app.MapHub<OrderHub>("/hubs/order");

app.MapEndpoints();

app.Run();

public partial class Program { }
