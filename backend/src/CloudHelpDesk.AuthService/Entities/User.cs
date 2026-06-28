using System.ComponentModel.DataAnnotations;
using CloudHelpDesk.Shared.Constants;

namespace CloudHelpDesk.AuthService.Entities;

public sealed class User
{
    public Guid Id { get; set; }

    [Required]
    [MaxLength(320)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = RoleConstants.User;

    public DateTime CreatedAt { get; set; }
}
