import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CriarPetRequest, AtualizarPetRequest, PetDto, HistoricoAtendimentoDto } from '../models/pet.model';
import { PagedResult, PaginacaoRequest } from '../models/paginacao.model';

@Injectable({ providedIn: 'root' })
export class PetService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Tutor ─────────────────────────────────────────────────────────────────
  meusPets(paginacao: PaginacaoRequest): Observable<PagedResult<PetDto>> {
    let params = new HttpParams()
      .set('pagina', paginacao.pagina ?? 1)
      .set('tamanhoPagina', paginacao.tamanhoPagina ?? 10);
    if (paginacao.busca) params = params.set('busca', paginacao.busca);
    return this.http.get<PagedResult<PetDto>>(`${this.base}/meus-pets`, { params });
  }

  /** Retorna todos os pets do tutor sem paginação (para selects). */
  listarMeus(): Observable<PetDto[]> {
    return this.http.get<PetDto[]>(`${this.base}/meus-pets/todos`);
  }

  criarMeuPet(dto: CriarPetRequest): Observable<PetDto> {
    return this.http.post<PetDto>(`${this.base}/meus-pets`, dto);
  }

  // ── Compartilhado ─────────────────────────────────────────────────────────
  obterPorId(id: string): Observable<PetDto> {
    return this.http.get<PetDto>(`${this.base}/pets/${id}`);
  }

  atualizar(id: string, dto: AtualizarPetRequest): Observable<PetDto> {
    return this.http.put<PetDto>(`${this.base}/pets/${id}`, dto);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/pets/${id}`);
  }

  historico(petId: string): Observable<HistoricoAtendimentoDto[]> {
    return this.http.get<HistoricoAtendimentoDto[]>(`${this.base}/pets/${petId}/historico`);
  }

  // ── Admin ─────────────────────────────────────────────────────────────────
  criar(tutorId: string, dto: CriarPetRequest): Observable<PetDto> {
    return this.http.post<PetDto>(`${this.base}/tutores/${tutorId}/pets`, dto);
  }

  listarPorTutor(tutorId: string, paginacao: PaginacaoRequest): Observable<PagedResult<PetDto>> {
    let params = new HttpParams()
      .set('pagina', paginacao.pagina ?? 1)
      .set('tamanhoPagina', paginacao.tamanhoPagina ?? 10);
    return this.http.get<PagedResult<PetDto>>(
      `${this.base}/tutores/${tutorId}/pets`, { params });
  }

  listarTodosPorTutor(tutorId: string): Observable<PetDto[]> {
    const params = new HttpParams().set('pagina', 1).set('tamanhoPagina', 200);
    return this.http.get<PagedResult<PetDto>>(
      `${this.base}/tutores/${tutorId}/pets`, { params })
      .pipe(map(r => r.items));
  }
}
