import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ConfiguracaoWhatsAppDto,
  LogNotificacaoDto,
  SalvarConfiguracaoWhatsAppDto,
  SalvarTemplateDto,
  TemplateNotificacaoDto
} from '../models/notificacao.model';

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/notificacoes`;

  // Configuração
  obterConfiguracao(): Observable<ConfiguracaoWhatsAppDto> {
    return this.http.get<ConfiguracaoWhatsAppDto>(`${this.base}/configuracao`);
  }

  salvarConfiguracao(dto: SalvarConfiguracaoWhatsAppDto): Observable<ConfiguracaoWhatsAppDto> {
    return this.http.put<ConfiguracaoWhatsAppDto>(`${this.base}/configuracao`, dto);
  }

  // Templates
  listarTemplates(): Observable<TemplateNotificacaoDto[]> {
    return this.http.get<TemplateNotificacaoDto[]>(`${this.base}/templates`);
  }

  salvarTemplate(id: number, dto: SalvarTemplateDto): Observable<TemplateNotificacaoDto> {
    return this.http.put<TemplateNotificacaoDto>(`${this.base}/templates/${id}`, dto);
  }

  // Logs
  listarLogs(params?: {
    mes?: number; ano?: number;
    apenasErros?: boolean; agendamentoId?: string;
  }): Observable<LogNotificacaoDto[]> {
    let p = new HttpParams();
    if (params?.mes)         p = p.set('mes', params.mes);
    if (params?.ano)         p = p.set('ano', params.ano);
    if (params?.apenasErros) p = p.set('apenasErros', true);
    if (params?.agendamentoId) p = p.set('agendamentoId', params.agendamentoId);
    return this.http.get<LogNotificacaoDto[]>(`${this.base}/logs`, { params: p });
  }
}
