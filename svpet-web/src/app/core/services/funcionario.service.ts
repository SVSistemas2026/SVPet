import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FuncionarioDto, CriarFuncionarioDto, AtualizarFuncionarioDto, ResetarSenhaDto
} from '../models/funcionario.model';

@Injectable({ providedIn: 'root' })
export class FuncionarioService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/funcionarios`;

  listar(): Observable<FuncionarioDto[]> {
    return this.http.get<FuncionarioDto[]>(this.base);
  }

  obter(id: string): Observable<FuncionarioDto> {
    return this.http.get<FuncionarioDto>(`${this.base}/${id}`);
  }

  criar(dto: CriarFuncionarioDto): Observable<FuncionarioDto> {
    return this.http.post<FuncionarioDto>(this.base, dto);
  }

  atualizar(id: string, dto: AtualizarFuncionarioDto): Observable<FuncionarioDto> {
    return this.http.put<FuncionarioDto>(`${this.base}/${id}`, dto);
  }

  ativar(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/ativar`, {});
  }

  desativar(id: string): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/desativar`, {});
  }

  resetarSenha(id: string, dto: ResetarSenhaDto): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}/resetar-senha`, dto);
  }
}
