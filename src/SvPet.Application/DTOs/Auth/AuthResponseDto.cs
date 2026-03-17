namespace SvPet.Application.DTOs.Auth;

public record AuthResponseDto(
    string AccessToken,
    string RefreshToken,
    int ExpiresEm,
    UsuarioInfoDto Usuario
);

public record UsuarioInfoDto(
    string Id,
    string Nome,
    string Email,
    string Perfil
);
