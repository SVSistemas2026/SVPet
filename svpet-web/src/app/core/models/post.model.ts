export interface PostResumoDto {
  postId: string;
  titulo: string;
  slug: string;
  resumo: string;
  fotoUrl: string | null;
  tags: string[] | null;
  publicado: boolean;
  publicadoEm: string | null;
  autorNome: string;
  createdAt: string;
}

export interface PostDto {
  postId: string;
  titulo: string;
  slug: string;
  resumo: string;
  conteudo: string;
  fotoUrl: string | null;
  tags: string[] | null;
  publicado: boolean;
  publicadoEm: string | null;
  autorId: string;
  autorNome: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface CriarPostDto {
  titulo: string;
  resumo: string;
  conteudo: string;
  fotoUrl?: string | null;
  tags?: string | null;
  publicado: boolean;
}

export interface AtualizarPostDto {
  titulo: string;
  resumo: string;
  conteudo: string;
  fotoUrl?: string | null;
  tags?: string | null;
  publicado: boolean;
}
