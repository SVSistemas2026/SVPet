export interface PagedResult<T> {
  items: T[];
  total: number;
  pagina: number;
  tamanhoPagina: number;
  totalPaginas: number;
}

export interface PaginacaoRequest {
  pagina?: number;
  tamanhoPagina?: number;
  busca?: string;
}
