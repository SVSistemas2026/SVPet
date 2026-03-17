import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClienteComPetsDto, CriarClienteDto } from '../models/cliente.model';
import { PagedResult, PaginacaoRequest } from '../models/paginacao.model';
import { TutorDto } from '../models/tutor.model';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly base = `${environment.apiUrl}/clientes`;

  constructor(private http: HttpClient) {}

  listar(paginacao: PaginacaoRequest): Observable<PagedResult<ClienteComPetsDto>> {
    let params = new HttpParams()
      .set('pagina', paginacao.pagina ?? 1)
      .set('tamanhoPagina', paginacao.tamanhoPagina ?? 20);
    if (paginacao.busca) params = params.set('busca', paginacao.busca);
    return this.http.get<PagedResult<ClienteComPetsDto>>(this.base, { params });
  }

  criar(dto: CriarClienteDto): Observable<TutorDto> {
    return this.http.post<TutorDto>(this.base, dto);
  }
}
