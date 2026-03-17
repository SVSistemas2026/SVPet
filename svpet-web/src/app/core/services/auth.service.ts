import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  LoginRequest,
  MeResponse,
  RegistrarRequest,
  RefreshTokenRequest,
  UsuarioInfo
} from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'svpet_access_token';
const REFRESH_TOKEN_KEY = 'svpet_refresh_token';
const USUARIO_KEY = 'svpet_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/autenticacao`;

  readonly usuario = signal<UsuarioInfo | null>(this.carregarUsuario());
  readonly isAutenticado = signal<boolean>(!!this.getAccessToken());

  constructor(private http: HttpClient, private router: Router) {}

  registrar(dto: RegistrarRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/registrar`, dto).pipe(
      tap(res => this.persistirSessao(res))
    );
  }

  login(dto: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, dto).pipe(
      tap(res => this.persistirSessao(res))
    );
  }

  me(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.apiUrl}/me`);
  }

  refresh(): Observable<AuthResponse> {
    const payload: RefreshTokenRequest = {
      accessToken: this.getAccessToken() ?? '',
      refreshToken: this.getRefreshToken() ?? ''
    };
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, payload).pipe(
      tap(res => this.persistirSessao(res))
    );
  }

  logout(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    this.usuario.set(null);
    this.isAutenticado.set(false);
    this.router.navigate(['/autenticacao/login']);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getPerfil(): string | null {
    return this.usuario()?.perfil ?? null;
  }

  isTokenExpirado(): boolean {
    const token = this.getAccessToken();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  private persistirSessao(res: AuthResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(res.usuario));
    this.usuario.set(res.usuario);
    this.isAutenticado.set(true);
  }

  private carregarUsuario(): UsuarioInfo | null {
    const raw = localStorage.getItem(USUARIO_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
}
