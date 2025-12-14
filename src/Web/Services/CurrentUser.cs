using System.Security.Claims;

using HerrBiggie.Application.Common.Interfaces;

namespace HerrBiggie.Web.Services;

public class CurrentUser : IUser
{
    private const string SessionIdKey = "SessionId";
    private const string XSessionIdHeader = "X-Session-Id";

    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUser(IHttpContextAccessor httpContextAccessor) =>
        _httpContextAccessor = httpContextAccessor;

    public string? Id => _httpContextAccessor?
        .HttpContext?
        .User?
        .FindFirstValue(ClaimTypes.NameIdentifier);

    public string SessionId =>
        _httpContextAccessor.
        HttpContext?
        .Items[SessionIdKey] as string ??
            _httpContextAccessor
            .HttpContext?
            .Request
            .Headers[XSessionIdHeader]
            .SingleOrDefault() ?? throw new InvalidOperationException("SessionId is missing.");
}
