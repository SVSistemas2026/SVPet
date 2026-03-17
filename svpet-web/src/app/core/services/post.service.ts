import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PostResumoDto, PostDto, CriarPostDto, AtualizarPostDto
} from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/posts`;

  listar(busca?: string, tag?: string, admin = false): Observable<PostResumoDto[]> {
    let params = new HttpParams();
    if (busca) params = params.set('busca', busca);
    if (tag)   params = params.set('tag', tag);
    if (admin) params = params.set('admin', true);
    return this.http.get<PostResumoDto[]>(this.base, { params });
  }

  obterPorSlug(slug: string): Observable<PostDto> {
    return this.http.get<PostDto>(`${this.base}/slug/${slug}`);
  }

  obterPorId(id: string): Observable<PostDto> {
    return this.http.get<PostDto>(`${this.base}/${id}`);
  }

  criar(dto: CriarPostDto): Observable<PostDto> {
    return this.http.post<PostDto>(this.base, dto);
  }

  atualizar(id: string, dto: AtualizarPostDto): Observable<PostDto> {
    return this.http.put<PostDto>(`${this.base}/${id}`, dto);
  }

  publicar(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/publicar`, {});
  }

  despublicar(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/despublicar`, {});
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
