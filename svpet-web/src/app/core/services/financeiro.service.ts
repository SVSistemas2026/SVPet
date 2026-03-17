import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CategoriaFinanceiraDto, CriarCategoriaDto, AtualizarCategoriaDto,
  LancamentoDto, CriarLancamentoDto, AtualizarLancamentoDto,
  FiltroLancamentoDto, ResumoFinanceiroDto
} from '../models/financeiro.model';

@Injectable({ providedIn: 'root' })
export class FinanceiroService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/financeiro`;

  // ── Categorias ────────────────────────────────────────────────────────────

  listarCategorias(apenasAtivas = false): Observable<CategoriaFinanceiraDto[]> {
    const params = apenasAtivas ? new HttpParams().set('apenasAtivas', true) : undefined;
    return this.http.get<CategoriaFinanceiraDto[]>(`${this.base}/categorias`, { params });
  }

  criarCategoria(dto: CriarCategoriaDto): Observable<CategoriaFinanceiraDto> {
    return this.http.post<CategoriaFinanceiraDto>(`${this.base}/categorias`, dto);
  }

  atualizarCategoria(id: string, dto: AtualizarCategoriaDto): Observable<CategoriaFinanceiraDto> {
    return this.http.put<CategoriaFinanceiraDto>(`${this.base}/categorias/${id}`, dto);
  }

  removerCategoria(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/categorias/${id}`);
  }

  // ── Lançamentos ───────────────────────────────────────────────────────────

  obterResumo(mes?: number, ano?: number): Observable<ResumoFinanceiroDto> {
    let params = new HttpParams();
    if (mes) params = params.set('mes', mes);
    if (ano) params = params.set('ano', ano);
    return this.http.get<ResumoFinanceiroDto>(`${this.base}/lancamentos/resumo`, { params });
  }

  listarLancamentos(filtro: FiltroLancamentoDto): Observable<LancamentoDto[]> {
    let params = new HttpParams();
    if (filtro.mes)        params = params.set('mes', filtro.mes);
    if (filtro.ano)        params = params.set('ano', filtro.ano);
    if (filtro.tipo != null) params = params.set('tipo', filtro.tipo);
    if (filtro.categoriaId) params = params.set('categoriaId', filtro.categoriaId);
    return this.http.get<LancamentoDto[]>(`${this.base}/lancamentos`, { params });
  }

  obterLancamento(id: string): Observable<LancamentoDto> {
    return this.http.get<LancamentoDto>(`${this.base}/lancamentos/${id}`);
  }

  criarLancamento(dto: CriarLancamentoDto): Observable<LancamentoDto> {
    return this.http.post<LancamentoDto>(`${this.base}/lancamentos`, dto);
  }

  atualizarLancamento(id: string, dto: AtualizarLancamentoDto): Observable<LancamentoDto> {
    return this.http.put<LancamentoDto>(`${this.base}/lancamentos/${id}`, dto);
  }

  removerLancamento(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/lancamentos/${id}`);
  }
}
