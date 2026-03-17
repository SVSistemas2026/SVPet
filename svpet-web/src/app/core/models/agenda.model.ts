export interface ConfiguracaoDiaSemanaDto {
  id: number;
  diaSemana: number;
  diaSemanaLabel: string;
  horaInicio: string; // "HH:mm"
  horaFim: string;    // "HH:mm"
  ativo: boolean;
}

export interface ConfiguracaoAgendaDto {
  id: number;
  duracaoSlotMinutos: number;
  intervaloEntreSlotMinutos: number;
  limiteReservasAntecipacaoDias: number;
  cancelamentoMinimoHoras: number;
  diasSemana: ConfiguracaoDiaSemanaDto[];
}

export interface SalvarDiaSemanaDto {
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  ativo: boolean;
}

export interface SalvarConfiguracaoAgendaDto {
  duracaoSlotMinutos: number;
  intervaloEntreSlotMinutos: number;
  limiteReservasAntecipacaoDias: number;
  cancelamentoMinimoHoras: number;
  diasSemana: SalvarDiaSemanaDto[];
}

export interface SlotDto {
  dataHoraInicio: string; // ISO UTC
  dataHoraFim: string;
  disponivel: boolean;
}

export interface BloqueioAgendaDto {
  bloqueioId: string;
  dataInicio: string;  // "yyyy-MM-dd"
  dataFim: string;
  horaInicio: string | null;
  horaFim: string | null;
  diaTodo: boolean;
  motivo: string;
  createdAt: string;
}

export interface CriarBloqueioDto {
  dataInicio: string;
  dataFim: string;
  horaInicio: string | null;
  horaFim: string | null;
  diaTodo: boolean;
  motivo: string;
}

export enum StatusAgendamento {
  Pendente   = 1,
  Confirmado = 2,
  EmExecucao = 3,
  Concluido  = 4,
  Cancelado  = 5
}

export const StatusAgendamentoLabel: Record<StatusAgendamento, string> = {
  [StatusAgendamento.Pendente]:   'Pendente',
  [StatusAgendamento.Confirmado]: 'Confirmado',
  [StatusAgendamento.EmExecucao]: 'Em Execução',
  [StatusAgendamento.Concluido]:  'Concluído',
  [StatusAgendamento.Cancelado]:  'Cancelado',
};

export interface AgendamentoDto {
  agendamentoId: string;
  tutorId: string;
  tutorNome: string;
  petId: string;
  petNome: string;
  petEspecie: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  status: StatusAgendamento;
  statusNome: string;
  observacoes: string | null;
  motivoCancelamento: string | null;
  createdAt: string;
}

export interface CriarAgendamentoDto {
  petId: string;
  servicoId: string | null;
  dataHoraInicio: string;
  observacoes: string | null;
}

export interface RemarcarAgendamentoDto {
  novaDataHoraInicio: string;
}

export interface CancelarAgendamentoDto {
  motivo: string | null;
}

// ── Agendamentos Recorrentes (Clubinho) ───────────────────────────────────────

export enum FrequenciaRecorrencia {
  Semanal   = 0,
  Quinzenal = 1,
  Mensal    = 2
}

export const FrequenciaRecorrenciaLabel: Record<FrequenciaRecorrencia, string> = {
  [FrequenciaRecorrencia.Semanal]:   'Semanal',
  [FrequenciaRecorrencia.Quinzenal]: 'Quinzenal',
  [FrequenciaRecorrencia.Mensal]:    'Mensal',
};

export interface AgendamentoRecorrenteDto {
  agendamentoRecorrenteId: string;
  tutorId: string;
  tutorNome: string;
  petId: string;
  petNome: string;
  petEspecie: string;
  servicoId: string | null;
  servicoNome: string | null;
  diaSemana: number;
  diaSemanaLabel: string;
  horaInicio: string;
  frequencia: FrequenciaRecorrencia;
  frequenciaLabel: string;
  dataInicio: string;
  dataFim: string;
  ativo: boolean;
  observacoes: string | null;
  createdAt: string;
}

export interface CriarAgendamentoRecorrenteDto {
  tutorId: string;
  petId: string;
  servicoId: string | null;
  diaSemana: number;
  horaInicio: string;
  frequencia: FrequenciaRecorrencia;
  dataInicio: string;
  dataFim: string;
  observacoes: string | null;
}
