namespace SvPet.Application.DTOs.Servicos;

public record ServicoDto(
    Guid ServicoId,
    string Nome,
    string? Descricao,
    decimal Preco,
    int DuracaoMinutos,
    bool Ativo
);

public record CriarServicoDto(
    string Nome,
    string? Descricao,
    decimal Preco,
    int DuracaoMinutos
);

public record AtualizarServicoDto(
    string Nome,
    string? Descricao,
    decimal Preco,
    int DuracaoMinutos,
    bool Ativo
);
