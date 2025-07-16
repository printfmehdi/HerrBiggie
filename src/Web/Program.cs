using HerrBiggie.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLocalFrontend", policy =>
    {
        policy.WithOrigins(
            "http://localhost:5173", // lokal
            "https://strong-entremet-9805df.netlify.app" // Netlify Frontend URL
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
    const string cookieName = "sessionId";

    var sessionId = context.Request.Cookies[cookieName];
    if (string.IsNullOrEmpty(sessionId))
    {
        sessionId = Guid.NewGuid().ToString();

        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = !app.Environment.IsDevelopment(),
            SameSite = app.Environment.IsDevelopment()
                ? SameSiteMode.Lax
                : SameSiteMode.None,
            MaxAge = TimeSpan.FromDays(30)
        };

        context.Response.Cookies.Append(cookieName, sessionId, cookieOptions);
    }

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
