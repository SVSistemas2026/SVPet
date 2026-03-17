import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RelatorioService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/relatorios`;

  baixarAgendamentos(params: {
    dataInicio: string;
    dataFim: string;
    status?: number;
    tutorId?: string;
  }): Observable<Blob> {
    let p = new HttpParams()
      .set('dataInicio', params.dataInicio)
      .set('dataFim', params.dataFim);
    if (params.status != null) p = p.set('status', params.status);
    if (params.tutorId)        p = p.set('tutorId', params.tutorId);
    return this.http.get(`${this.base}/agendamentos`, { params: p, responseType: 'blob' });
  }

  baixarFinanceiro(mes: number, ano: number, tipo?: number): Observable<Blob> {
    let p = new HttpParams().set('mes', mes).set('ano', ano);
    if (tipo != null) p = p.set('tipo', tipo);
    return this.http.get(`${this.base}/financeiro`, { params: p, responseType: 'blob' });
  }

  baixarAtendimentosPet(petId: string): Observable<Blob> {
    return this.http.get(`${this.base}/pets/${petId}/atendimentos`, { responseType: 'blob' });
  }
}
