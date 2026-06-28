using CloudHelpDesk.AuthService.Entities;

namespace CloudHelpDesk.AuthService.Services;

public interface IJwtTokenService
{
    string GenerateToken(User user);
}
