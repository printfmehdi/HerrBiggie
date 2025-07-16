using System.Security.Claims;

using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Web.Services;

public class CurrentUser : IUser
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUser(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string? Id => _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);

    public string? SessionId =>
        _httpContextAccessor.HttpContext?.Items["SessionId"] as string
        ?? _httpContextAccessor.HttpContext?.Request.Cookies["sessionId"];
}
