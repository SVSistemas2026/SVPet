export interface ServicoDto {
  servicoId: string;
  nome: string;
  descricao: string | null;
  preco: number;
  duracaoMinutos: number;
  ativo: boolean;
}

export interface CriarServicoDto {
  nome: string;
  descricao: string | null;
  preco: number;
  duracaoMinutos: number;
}

export interface AtualizarServicoDto {
  nome: string;
  descricao: string | null;
  preco: number;
  duracaoMinutos: number;
  ativo: boolean;
}

export interface FichaAtendimentoDto {
  fichaId: string;
  agendamentoId: string;
  pesoKg: number | null;
  observacoesAtendimento: string | null;
  recomendacoesTutor: string | null;
  funcionarioId: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface SalvarFichaDto {
  pesoKg: number | null;
  observacoesAtendimento: string | null;
  recomendacoesTutor: string | null;
}
