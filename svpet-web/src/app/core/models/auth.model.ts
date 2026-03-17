export interface RegistrarRequest {
  nome: string;
  email: string;
  senha: string;
  confirmacaoSenha: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface UsuarioInfo {
  id: string;
  nome: string;
  email: string;
  perfil: 'Tutor' | 'Admin' | 'Funcionario';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresEm: number;
  usuario: UsuarioInfo;
}

export interface RefreshTokenRequest {
  accessToken: string;
  refreshToken: string;
}

export interface MeResponse {
  id: string;
  nome: string;
  email: string;
  perfil: string;
}
