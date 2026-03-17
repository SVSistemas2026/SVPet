using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Agenda;

public record AgendamentoDto(
    Guid AgendamentoId,
    Guid TutorId,
    string TutorNome,
    Guid PetId,
    string PetNome,
    string PetEspecie,
    Guid? ServicoId,
    string? ServicoNome,
    decimal? PrecoFixado,
    DateTime DataHoraInicio,
    DateTime DataHoraFim,
    StatusAgendamento Status,
    string StatusNome,
    string? Observacoes,
    string? MotivoCancelamento,
    bool TemFicha,
    DateTime CreatedAt
);

public record CriarAgendamentoDto(
    Guid PetId,
    Guid? ServicoId,
    DateTime DataHoraInicio,
    string? Observacoes
);

public record RemarcarAgendamentoDto(DateTime NovaDataHoraInicio);

public record CancelarAgendamentoDto(string? Motivo);

public record FiltroAgendaDto(
    int? Mes,
    int? Ano,
    Guid? TutorId,
    StatusAgendamento? Status
);
