namespace HerrBiggie.Web.Dtos.Auth;

public record LoginResponseDto
{
    public required string Token { get; init; }
    public required string ExpiresAt { get; init; }
    public required string UserName { get; init; }
    public required List<string> Roles { get; init; }
}
