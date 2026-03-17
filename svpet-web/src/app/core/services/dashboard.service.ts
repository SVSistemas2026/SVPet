import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardAdminDto, DashboardTutorDto } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/dashboard`;

  obterAdmin(): Observable<DashboardAdminDto> {
    return this.http.get<DashboardAdminDto>(`${this.base}/admin`);
  }

  obterTutor(): Observable<DashboardTutorDto> {
    return this.http.get<DashboardTutorDto>(`${this.base}/tutor`);
  }
}
