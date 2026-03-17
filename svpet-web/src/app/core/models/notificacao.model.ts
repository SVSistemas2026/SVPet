export interface ConfiguracaoWhatsAppDto {
  id: number;
  instanceUrl: string;
  apiKey: string;
  instanceName: string;
  horasAntesLembrete: number;
  ativo: boolean;
}

export interface SalvarConfiguracaoWhatsAppDto {
  instanceUrl: string;
  apiKey: string;
  instanceName: string;
  horasAntesLembrete: number;
  ativo: boolean;
}

export enum EventoNotificacao {
  AgendamentoCriado     = 1,
  AgendamentoConfirmado = 2,
  LembreteAntes         = 3,
  AgendamentoCancelado  = 4,
  AgendamentoConcluido  = 5
}

export interface TemplateNotificacaoDto {
  id: number;
  evento: EventoNotificacao;
  eventoLabel: string;
  mensagem: string;
  ativo: boolean;
}

export interface SalvarTemplateDto {
  mensagem: string;
  ativo: boolean;
}

export interface LogNotificacaoDto {
  logId: string;
  agendamentoId: string;
  evento: EventoNotificacao;
  eventoLabel: string;
  destinatario: string;
  mensagemEnviada: string;
  sucesso: boolean;
  erroDetalhes: string | null;
  createdAt: string;
}
