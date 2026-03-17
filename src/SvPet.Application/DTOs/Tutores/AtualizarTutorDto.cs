namespace SvPet.Application.DTOs.Tutores;

public record AtualizarTutorDto(
    string? Telefone,
    string? Cep,
    string? Logradouro,
    string? Numero,
    string? Complemento,
    string? Bairro,
    string? Cidade,
    string? Estado
);
