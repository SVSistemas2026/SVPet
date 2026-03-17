export enum TipoLancamento {
  Receita = 1,
  Despesa = 2
}

export interface CategoriaFinanceiraDto {
  categoriaId: string;
  nome: string;
  tipo: TipoLancamento;
  tipoLabel: string;
  ativo: boolean;
}

export interface CriarCategoriaDto {
  nome: string;
  tipo: TipoLancamento;
}

export interface AtualizarCategoriaDto {
  nome: string;
  tipo: TipoLancamento;
  ativo: boolean;
}

export interface LancamentoDto {
  lancamentoId: string;
  tipo: TipoLancamento;
  tipoLabel: string;
  descricao: string;
  valor: number;
  dataLancamento: string; // DateOnly → "yyyy-MM-dd"
  categoriaId: string;
  categoriaNome: string;
  agendamentoId: string | null;
  observacoes: string | null;
  createdAt: string;
}

export interface CriarLancamentoDto {
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  dataLancamento: string;
  categoriaId: string;
  agendamentoId?: string | null;
  observacoes?: string | null;
}

export interface AtualizarLancamentoDto {
  descricao: string;
  valor: number;
  dataLancamento: string;
  categoriaId: string;
  observacoes?: string | null;
}

export interface FiltroLancamentoDto {
  mes?: number;
  ano?: number;
  tipo?: TipoLancamento;
  categoriaId?: string;
}

export interface ResumoCategoriaDto {
  nome: string;
  tipo: TipoLancamento;
  total: number;
}

export interface ResumoFinanceiroDto {
  mes: number;
  ano: number;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
  porCategoria: ResumoCategoriaDto[];
}
