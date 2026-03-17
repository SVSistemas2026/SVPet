namespace SvPet.Application.DTOs.Agenda;

public record BloqueioAgendaDto(
    Guid BloqueioId,
    DateOnly DataInicio,
    DateOnly DataFim,
    string? HoraInicio,   // "HH:mm" UTC, null se DiaTodo
    string? HoraFim,      // "HH:mm" UTC, null se DiaTodo
    bool DiaTodo,
    string Motivo,
    DateTime CreatedAt
);

public record CriarBloqueioDto(
    DateOnly DataInicio,
    DateOnly DataFim,
    string? HoraInicio,
    string? HoraFim,
    bool DiaTodo,
    string Motivo
);
