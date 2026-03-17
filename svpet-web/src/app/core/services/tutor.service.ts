import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AtualizarTutorRequest, CriarTutorAdminDto, TutorDto, TutorResumoDto } from '../models/tutor.model';
import { PagedResult, PaginacaoRequest } from '../models/paginacao.model';

@Injectable({ providedIn: 'root' })
export class TutorService {
  private readonly base = `${environment.apiUrl}/tutores`;

  constructor(private http: HttpClient) {}

  // ── Admin ─────────────────────────────────────────────────────────────────
  listar(paginacao: PaginacaoRequest): Observable<PagedResult<TutorResumoDto>> {
    let params = new HttpParams()
      .set('pagina', paginacao.pagina ?? 1)
      .set('tamanhoPagina', paginacao.tamanhoPagina ?? 10);
    if (paginacao.busca) params = params.set('busca', paginacao.busca);
    return this.http.get<PagedResult<TutorResumoDto>>(this.base, { params });
  }

  obterPorId(id: string): Observable<TutorDto> {
    return this.http.get<TutorDto>(`${this.base}/${id}`);
  }

  criar(dto: CriarTutorAdminDto): Observable<TutorDto> {
    return this.http.post<TutorDto>(this.base, dto);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // ── Tutor (próprio perfil) ────────────────────────────────────────────────
  meuPerfil(): Observable<TutorDto> {
    return this.http.get<TutorDto>(`${this.base}/meu-perfil`);
  }

  atualizarMeuPerfil(dto: AtualizarTutorRequest): Observable<TutorDto> {
    return this.http.put<TutorDto>(`${this.base}/meu-perfil`, dto);
  }
}
