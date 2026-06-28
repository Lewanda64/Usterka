using System.ComponentModel.DataAnnotations;

namespace CloudHelpDesk.AuthService.Configuration;

public sealed class JwtOptionsValidation
{
    [Required]
    public string Issuer { get; init; } = string.Empty;

    [Required]
    public string Audience { get; init; } = string.Empty;

    [Required]
    [MinLength(16)]
    public string Secret { get; init; } = string.Empty;

    [Range(1, 1440)]
    public int ExpiryMinutes { get; init; } = 60;
}
