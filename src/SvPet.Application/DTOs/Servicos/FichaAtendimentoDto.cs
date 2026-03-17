namespace SvPet.Application.DTOs.Servicos;

public record FichaAtendimentoDto(
    Guid FichaId,
    Guid AgendamentoId,
    decimal? PesoKg,
    string? ObservacoesAtendimento,
    string? RecomendacoesTutor,
    string FuncionarioId,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record SalvarFichaDto(
    decimal? PesoKg,
    string? ObservacoesAtendimento,
    string? RecomendacoesTutor
);
