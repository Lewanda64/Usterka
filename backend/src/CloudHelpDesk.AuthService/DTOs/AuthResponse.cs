namespace CloudHelpDesk.AuthService.DTOs;

public sealed class AuthResponse
{
    public string Token { get; init; } = string.Empty;
    public UserDto User { get; init; } = new();
}
