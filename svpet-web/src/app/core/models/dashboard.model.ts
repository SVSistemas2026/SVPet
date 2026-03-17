export interface AgendamentoDashboardDto {
  agendamentoId: string;
  dataHoraInicio: string;
  tutorNome: string;
  petNome: string;
  servicoNome: string | null;
  statusLabel: string;
}

export interface LancamentoDashboardDto {
  lancamentoId: string;
  descricao: string;
  valor: number;
  tipo: number;
  tipoLabel: string;
  dataLancamento: string;
}

export interface DashboardAdminDto {
  agendamentosHoje: number;
  agendamentosSemana: number;
  agendamentosPendentesAprovacao: number;
  agendamentosEmExecucao: number;
  receitaMes: number;
  despesasMes: number;
  saldoMes: number;
  tutoresAtivos: number;
  petsAtendidosMes: number;
  proximosAgendamentos: AgendamentoDashboardDto[];
  ultimosLancamentos: LancamentoDashboardDto[];
}

export interface DashboardTutorDto {
  totalPets: number;
  agendamentosPendentes: number;
  agendamentosConfirmados: number;
  proximosAgendamentos: AgendamentoDashboardDto[];
}
