namespace SvPet.Application.DTOs.Auth;

public record RegistrarRequestDto(
    string Nome,
    string Email,
    string Senha,
    string ConfirmacaoSenha
);
