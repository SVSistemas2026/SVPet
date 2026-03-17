using SvPet.Domain.Enums;

namespace SvPet.Application.DTOs.Relatorios;

public record FiltroRelatorioAgendamentosDto(
    DateOnly DataInicio,
    DateOnly DataFim,
    StatusAgendamento? Status = null,
    Guid? TutorId = null
);

public record FiltroRelatorioFinanceiroDto(
    int Mes,
    int Ano,
    TipoLancamento? Tipo = null
);
