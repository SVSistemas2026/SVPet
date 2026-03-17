export interface CriarTutorAdminDto {
  nome: string;
  email: string;
  senha: string;
  telefone: string | null;
  cidade: string | null;
  estado: string | null;
}

export interface TutorDto {
  tutorId: string;
  usuarioId: string;
  nome: string;
  email: string;
  telefone: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  totalPets: number;
  createdAt: string;
}

export interface TutorResumoDto {
  tutorId: string;
  nome: string;
  email: string;
  telefone: string | null;
  cidade: string | null;
  estado: string | null;
  totalPets: number;
  createdAt: string;
}

export interface AtualizarTutorRequest {
  telefone: string | null;
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
}
