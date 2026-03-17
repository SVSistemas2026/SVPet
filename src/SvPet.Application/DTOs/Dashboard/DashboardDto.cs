namespace SvPet.Application.DTOs.Dashboard;

public record DashboardAdminDto(
    // Agendamentos
    int AgendamentosHoje,
    int AgendamentosSemana,
    int AgendamentosPendentesAprovacao,
    int AgendamentosEmExecucao,
    // Financeiro (mês atual)
    decimal ReceitaMes,
    decimal DespesasMes,
    decimal SaldoMes,
    // Cadastros
    int TutoresAtivos,
    int PetsAtendidosMes,
    // Listas rápidas
    IEnumerable<AgendamentoDashboardDto> ProximosAgendamentos,
    IEnumerable<LancamentoDashboardDto> UltimosLancamentos
);

public record AgendamentoDashboardDto(
    Guid AgendamentoId,
    DateTime DataHoraInicio,
    string TutorNome,
    string PetNome,
    string? ServicoNome,
    string StatusLabel
);

public record LancamentoDashboardDto(
    Guid LancamentoId,
    string Descricao,
    decimal Valor,
    int Tipo,
    string TipoLabel,
    DateOnly DataLancamento
);

public record DashboardTutorDto(
    int TotalPets,
    int AgendamentosPendentes,
    int AgendamentosConfirmados,
    IEnumerable<AgendamentoDashboardDto> ProximosAgendamentos
);
