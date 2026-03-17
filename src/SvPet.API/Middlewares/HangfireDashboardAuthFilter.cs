using Hangfire.Dashboard;
using SvPet.Domain.Enums;

namespace SvPet.API.Middlewares;

public class HangfireDashboardAuthFilter : IDashboardAuthorizationFilter
{
    public bool Authorize(DashboardContext context)
    {
        var httpContext = context.GetHttpContext();

        // Em desenvolvimento, permite acesso livre
        if (httpContext.RequestServices
            .GetRequiredService<IWebHostEnvironment>()
            .IsDevelopment())
            return true;

        return httpContext.User.Identity?.IsAuthenticated == true
            && httpContext.User.IsInRole(PerfilUsuario.Admin);
    }
}
