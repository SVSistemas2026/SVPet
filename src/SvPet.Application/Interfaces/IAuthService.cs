using SvPet.Application.DTOs.Auth;

namespace SvPet.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegistrarAsync(RegistrarRequestDto dto, CancellationToken ct = default);
    Task<AuthResponseDto> LoginAsync(LoginRequestDto dto, CancellationToken ct = default);
    Task<MeResponseDto> MeAsync(string userId, CancellationToken ct = default);
    Task<AuthResponseDto> RefreshAsync(RefreshTokenRequestDto dto, CancellationToken ct = default);
    Task<UsuarioInfoDto> CriarUsuarioAsync(CriarUsuarioRequestDto dto, CancellationToken ct = default);
}
