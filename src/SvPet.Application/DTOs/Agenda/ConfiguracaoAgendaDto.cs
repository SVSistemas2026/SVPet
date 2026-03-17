namespace SvPet.Application.DTOs.Agenda;

public record ConfiguracaoAgendaDto(
    int Id,
    int DuracaoSlotMinutos,
    int IntervaloEntreSlotMinutos,
    int LimiteReservasAntecipacaoDias,
    int CancelamentoMinimoHoras,
    IEnumerable<ConfiguracaoDiaSemanaDto> DiasSemana
);

public record ConfiguracaoDiaSemanaDto(
    int Id,
    int DiaSemana,         // 0=Dom … 6=Sáb
    string DiaSemanaLabel,
    string HoraInicio,     // "HH:mm" UTC
    string HoraFim,        // "HH:mm" UTC
    bool Ativo
);

public record SalvarConfiguracaoAgendaDto(
    int DuracaoSlotMinutos,
    int IntervaloEntreSlotMinutos,
    int LimiteReservasAntecipacaoDias,
    int CancelamentoMinimoHoras,
    IEnumerable<SalvarDiaSemanaDto> DiasSemana
);

public record SalvarDiaSemanaDto(
    int DiaSemana,
    string HoraInicio,   // "HH:mm"
    string HoraFim,      // "HH:mm"
    bool Ativo
);
