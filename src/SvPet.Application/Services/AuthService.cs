using Microsoft.AspNetCore.Identity;
using SvPet.Application.DTOs.Auth;
using SvPet.Application.Interfaces;
using SvPet.Domain.Entities;
using SvPet.Domain.Enums;

namespace SvPet.Application.Services;

public class AuthService(
    UserManager<ApplicationUser> userManager,
    IJwtService jwtService) : IAuthService
{
    public async Task<AuthResponseDto> RegistrarAsync(RegistrarRequestDto dto, CancellationToken ct = default)
    {
        var existe = await userManager.FindByEmailAsync(dto.Email);
        if (existe is not null)
            throw new ConflictException("Email já cadastrado.");

        var user = new ApplicationUser
        {
            Nome = dto.Nome,
            Email = dto.Email,
            UserName = dto.Email,
            CreatedAt = DateTime.UtcNow
        };

        var result = await userManager.CreateAsync(user, dto.Senha);
        if (!result.Succeeded)
            throw new ValidationException(result.Errors.Select(e => e.Description));

        await userManager.AddToRoleAsync(user, PerfilUsuario.Tutor);

        return await GerarTokensAsync(user, PerfilUsuario.Tutor);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto, CancellationToken ct = default)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null || user.IsDeleted)
            throw new UnauthorizedException("Credenciais inválidas.");

        var senhaValida = await userManager.CheckPasswordAsync(user, dto.Senha);
        if (!senhaValida)
            throw new UnauthorizedException("Credenciais inválidas.");

        var roles = await userManager.GetRolesAsync(user);
        var role = roles.FirstOrDefault() ?? PerfilUsuario.Tutor;

        return await GerarTokensAsync(user, role);
    }

    public async Task<MeResponseDto> MeAsync(string userId, CancellationToken ct = default)
    {
        var user = await userManager.FindByIdAsync(userId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        var roles = await userManager.GetRolesAsync(user);
        return new MeResponseDto(user.Id, user.Nome, user.Email!, roles.FirstOrDefault() ?? string.Empty);
    }

    public async Task<AuthResponseDto> RefreshAsync(RefreshTokenRequestDto dto, CancellationToken ct = default)
    {
        var principal = jwtService.ObterPrincipalDoTokenExpirado(dto.AccessToken)
            ?? throw new UnauthorizedException("Token inválido.");

        var userId = principal.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
            ?? throw new UnauthorizedException("Token inválido.");

        var user = await userManager.FindByIdAsync(userId)
            ?? throw new UnauthorizedException("Token inválido.");

        if (user.IsDeleted
            || user.RefreshToken != dto.RefreshToken
            || user.RefreshTokenExpiry <= DateTime.UtcNow)
            throw new UnauthorizedException("Refresh token inválido ou expirado.");

        var roles = await userManager.GetRolesAsync(user);
        var role = roles.FirstOrDefault() ?? PerfilUsuario.Tutor;

        return await GerarTokensAsync(user, role);
    }

    public async Task<UsuarioInfoDto> CriarUsuarioAsync(CriarUsuarioRequestDto dto, CancellationToken ct = default)
    {
        if (!PerfilUsuario.Todos.Contains(dto.Perfil))
            throw new ValidationException([$"Perfil '{dto.Perfil}' inválido."]);

        var existe = await userManager.FindByEmailAsync(dto.Email);
        if (existe is not null)
            throw new ConflictException("Email já cadastrado.");

        var user = new ApplicationUser
        {
            Nome = dto.Nome,
            Email = dto.Email,
            UserName = dto.Email,
            CreatedAt = DateTime.UtcNow
        };

        var result = await userManager.CreateAsync(user, dto.Senha);
        if (!result.Succeeded)
            throw new ValidationException(result.Errors.Select(e => e.Description));

        await userManager.AddToRoleAsync(user, dto.Perfil);

        return new UsuarioInfoDto(user.Id, user.Nome, user.Email!, dto.Perfil);
    }

    // ── Privado ──────────────────────────────────────────────────────────────

    private async Task<AuthResponseDto> GerarTokensAsync(ApplicationUser user, string role)
    {
        var accessToken = jwtService.GerarAccessToken(user, role);
        var refreshToken = jwtService.GerarRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        user.UpdatedAt = DateTime.UtcNow;
        await userManager.UpdateAsync(user);

        return new AuthResponseDto(
            accessToken,
            refreshToken,
            jwtService.AccessTokenExpiresInSeconds,
            new UsuarioInfoDto(user.Id, user.Nome, user.Email!, role)
        );
    }
}
