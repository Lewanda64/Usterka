using CloudHelpDesk.AuthService.Configuration;
using CloudHelpDesk.AuthService.Entities;
using CloudHelpDesk.Shared.Constants;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace CloudHelpDesk.AuthService.Data;

public sealed class AuthDbSeeder
{
    private readonly AuthDbContext _dbContext;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IOptions<AdminSeedOptions> _adminSeedOptions;
    private readonly ILogger<AuthDbSeeder> _logger;

    public AuthDbSeeder(
        AuthDbContext dbContext,
        IPasswordHasher<User> passwordHasher,
        IOptions<AdminSeedOptions> adminSeedOptions,
        ILogger<AuthDbSeeder> logger)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _adminSeedOptions = adminSeedOptions;
        _logger = logger;
    }

    public async Task SeedAdminAsync(CancellationToken cancellationToken = default)
    {
        var options = _adminSeedOptions.Value;
        var email = options.Email.Trim().ToLowerInvariant();

        var exists = await _dbContext.Users.AnyAsync(x => x.Email == email, cancellationToken);
        if (exists)
        {
            return;
        }

        var admin = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            FirstName = options.FirstName.Trim(),
            LastName = options.LastName.Trim(),
            Role = RoleConstants.Admin,
            CreatedAt = DateTime.UtcNow
        };

        var password = string.IsNullOrWhiteSpace(options.Password) ? "Admin123!" : options.Password;
        admin.PasswordHash = _passwordHasher.HashPassword(admin, password);

        _dbContext.Users.Add(admin);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Development admin account seeded: {Email}", admin.Email);
    }
}
