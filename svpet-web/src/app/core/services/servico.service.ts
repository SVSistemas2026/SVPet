import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AtualizarServicoDto,
  CriarServicoDto,
  FichaAtendimentoDto,
  SalvarFichaDto,
  ServicoDto
} from '../models/servico.model';

@Injectable({ providedIn: 'root' })
export class ServicoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/servicos`;

  listar(apenasAtivos = true): Observable<ServicoDto[]> {
    return this.http.get<ServicoDto[]>(this.base, {
      params: { apenasAtivos: apenasAtivos.toString() }
    });
  }

  obterPorId(id: string): Observable<ServicoDto> {
    return this.http.get<ServicoDto>(`${this.base}/${id}`);
  }

  criar(dto: CriarServicoDto): Observable<ServicoDto> {
    return this.http.post<ServicoDto>(this.base, dto);
  }

  atualizar(id: string, dto: AtualizarServicoDto): Observable<ServicoDto> {
    return this.http.put<ServicoDto>(`${this.base}/${id}`, dto);
  }

  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // Ficha de Atendimento
  obterFicha(agendamentoId: string): Observable<FichaAtendimentoDto> {
    return this.http.get<FichaAtendimentoDto>(
      `${environment.apiUrl}/agendamentos/${agendamentoId}/ficha`);
  }

  salvarFicha(agendamentoId: string, dto: SalvarFichaDto): Observable<FichaAtendimentoDto> {
    return this.http.put<FichaAtendimentoDto>(
      `${environment.apiUrl}/agendamentos/${agendamentoId}/ficha`, dto);
  }
}
