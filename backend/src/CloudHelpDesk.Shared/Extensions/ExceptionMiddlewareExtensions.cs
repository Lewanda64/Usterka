using CloudHelpDesk.Shared.Middleware;
using Microsoft.AspNetCore.Builder;

namespace CloudHelpDesk.Shared.Extensions;

public static class ExceptionMiddlewareExtensions
{
    public static IApplicationBuilder UseGlobalExceptionMiddleware(this IApplicationBuilder app)
    {
        return app.UseMiddleware<GlobalExceptionMiddleware>();
    }
}
