using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using HerrBiggie.Infrastructure.Identity;
using HerrBiggie.Web.Dtos.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace HerrBiggie.Web.Endpoints.Admin;

public class Auth : EndpointGroupBase
{
    public override void Map(WebApplication app)
    {
        app.MapGroup(this)
            .MapPost("/login", Login);
    }

    public async Task<IResult> Login(
        LoginRequestDto request,
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration)
    {
        var user = await userManager.FindByEmailAsync(request.Email);

        if (user == null ||
            !await userManager.CheckPasswordAsync(
                user,
                request.Password))
        {
            return Results.Unauthorized();
        }

        var roles = await userManager.GetRolesAsync(user);
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.UserName ?? user.Email!)
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var key = Encoding.UTF8.GetBytes(configuration["Jwt:Key"]!);
        var issuer = configuration["Jwt:Issuer"];
        var audience = configuration["Jwt:Audience"];
        var expires = DateTime.UtcNow.AddHours(3);

        var token = new JwtSecurityToken(
            issuer,
            audience,
            claims,
            expires: expires,
            signingCredentials: new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256)
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

        return Results.Ok(new LoginResponseDto
        {
            Token = tokenString,
            ExpiresAt = expires.ToString("O"),
            UserName = user.UserName ?? user.Email!,
            Roles = roles.ToList()
        });
    }
}
