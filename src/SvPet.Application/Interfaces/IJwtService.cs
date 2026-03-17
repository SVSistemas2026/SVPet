using System.Security.Claims;
using SvPet.Domain.Entities;

namespace SvPet.Application.Interfaces;

public interface IJwtService
{
    string GerarAccessToken(ApplicationUser user, string role);
    string GerarRefreshToken();
    ClaimsPrincipal? ObterPrincipalDoTokenExpirado(string token);
    int AccessTokenExpiresInSeconds { get; }
}
