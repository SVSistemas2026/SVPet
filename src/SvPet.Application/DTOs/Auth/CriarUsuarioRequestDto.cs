namespace SvPet.Application.DTOs.Auth;

public record CriarUsuarioRequestDto(
    string Nome,
    string Email,
    string Senha,
    string Perfil
);
