using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Pets;

public record HistoricoAtendimentoDto(
    Guid AgendamentoId,
    DateTime DataHoraInicio,
    string? ServicoNome,
    decimal? PrecoFixado,
    StatusAgendamento Status,
    string? ObservacoesAtendimento,
    string? RecomendacoesTutor,
    decimal? PesoKg,
    string? Observacoes
);
