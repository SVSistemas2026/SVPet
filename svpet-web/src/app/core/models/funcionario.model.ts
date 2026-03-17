export interface FuncionarioDto {
  funcionarioId: string;
  usuarioId: string;
  nome: string;
  email: string;
  cargo: string | null;
  especialidades: string[] | null;
  ativo: boolean;
  createdAt: string;
}

export interface CriarFuncionarioDto {
  nome: string;
  email: string;
  senha: string;
  cargo?: string | null;
  especialidades?: string | null;
}

export interface AtualizarFuncionarioDto {
  nome: string;
  cargo?: string | null;
  especialidades?: string | null;
}

export interface ResetarSenhaDto {
  novaSenha: string;
}
