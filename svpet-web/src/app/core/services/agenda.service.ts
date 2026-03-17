import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AgendamentoDto,
  AgendamentoRecorrenteDto,
  BloqueioAgendaDto,
  CancelarAgendamentoDto,
  ConfiguracaoAgendaDto,
  CriarAgendamentoDto,
  CriarAgendamentoRecorrenteDto,
  CriarBloqueioDto,
  RemarcarAgendamentoDto,
  SalvarConfiguracaoAgendaDto,
  SlotDto,
  StatusAgendamento
} from '../models/agenda.model';

@Injectable({ providedIn: 'root' })
export class AgendaService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/agenda`;
  private baseAg = `${environment.apiUrl}/agendamentos`;

  // ── Configuração ──────────────────────────────────────────────────────────

  obterConfiguracao(): Observable<ConfiguracaoAgendaDto> {
    return this.http.get<ConfiguracaoAgendaDto>(`${this.base}/configuracao`);
  }

  salvarConfiguracao(dto: SalvarConfiguracaoAgendaDto): Observable<ConfiguracaoAgendaDto> {
    return this.http.put<ConfiguracaoAgendaDto>(`${this.base}/configuracao`, dto);
  }

  // ── Bloqueios ─────────────────────────────────────────────────────────────

  listarBloqueios(mes: number, ano: number): Observable<BloqueioAgendaDto[]> {
    const params = new HttpParams().set('mes', mes).set('ano', ano);
    return this.http.get<BloqueioAgendaDto[]>(`${this.base}/bloqueios`, { params });
  }

  obterBloqueio(id: string): Observable<BloqueioAgendaDto> {
    return this.http.get<BloqueioAgendaDto>(`${this.base}/bloqueios/${id}`);
  }

  criarBloqueio(dto: CriarBloqueioDto): Observable<BloqueioAgendaDto> {
    return this.http.post<BloqueioAgendaDto>(`${this.base}/bloqueios`, dto);
  }

  removerBloqueio(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/bloqueios/${id}`);
  }

  // ── Slots ─────────────────────────────────────────────────────────────────

  obterSlots(data: string, servicoId?: string | null): Observable<SlotDto[]> {
    let params = new HttpParams().set('data', data);
    if (servicoId) params = params.set('servicoId', servicoId);
    return this.http.get<SlotDto[]>(`${this.base}/slots`, { params });
  }

  // ── Agendamentos Recorrentes ───────────────────────────────────────────────

  private baseRec = `${environment.apiUrl}/agendamentos-recorrentes`;

  listarRecorrentes(): Observable<AgendamentoRecorrenteDto[]> {
    return this.http.get<AgendamentoRecorrenteDto[]>(this.baseRec);
  }

  criarRecorrente(dto: CriarAgendamentoRecorrenteDto): Observable<AgendamentoRecorrenteDto> {
    return this.http.post<AgendamentoRecorrenteDto>(this.baseRec, dto);
  }

  alterarAtivoRecorrente(id: string, ativo: boolean): Observable<AgendamentoRecorrenteDto> {
    return this.http.patch<AgendamentoRecorrenteDto>(`${this.baseRec}/${id}/ativo`, ativo);
  }

  removerRecorrente(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseRec}/${id}`);
  }

  // ── Agendamentos ──────────────────────────────────────────────────────────

  listar(params?: {
    mes?: number; ano?: number;
    tutorId?: string; status?: StatusAgendamento;
  }): Observable<AgendamentoDto[]> {
    let p = new HttpParams();
    if (params?.mes)     p = p.set('mes', params.mes);
    if (params?.ano)     p = p.set('ano', params.ano);
    if (params?.tutorId) p = p.set('tutorId', params.tutorId);
    if (params?.status !== undefined) p = p.set('status', params.status);
    return this.http.get<AgendamentoDto[]>(this.baseAg, { params: p });
  }

  obterPorId(id: string): Observable<AgendamentoDto> {
    return this.http.get<AgendamentoDto>(`${this.baseAg}/${id}`);
  }

  criar(dto: CriarAgendamentoDto): Observable<AgendamentoDto> {
    return this.http.post<AgendamentoDto>(this.baseAg, dto);
  }

  remarcar(id: string, dto: RemarcarAgendamentoDto): Observable<AgendamentoDto> {
    return this.http.put<AgendamentoDto>(`${this.baseAg}/${id}/remarcar`, dto);
  }

  cancelar(id: string, dto: CancelarAgendamentoDto): Observable<AgendamentoDto> {
    return this.http.put<AgendamentoDto>(`${this.baseAg}/${id}/cancelar`, dto);
  }

  confirmar(id: string): Observable<void> {
    return this.http.put<void>(`${this.baseAg}/${id}/confirmar`, {});
  }

  iniciar(id: string): Observable<void> {
    return this.http.put<void>(`${this.baseAg}/${id}/iniciar`, {});
  }

  concluir(id: string): Observable<void> {
    return this.http.put<void>(`${this.baseAg}/${id}/concluir`, {});
  }
}
