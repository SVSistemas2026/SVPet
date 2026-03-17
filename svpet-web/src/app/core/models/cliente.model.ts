import { Especie } from './pet.model';

export interface PetResumoClienteDto {
  petId: string;
  nome: string;
  especie: Especie;
  especieNome: string;
  raca: string | null;
  idadeAnos: number | null;
  clubinho: boolean;
  ultimaVacina: string | null;
  ultimoVermifugo: string | null;
}

export interface ClienteComPetsDto {
  tutorId: string;
  nome: string;
  email: string;
  telefone: string | null;
  cidade: string | null;
  estado: string | null;
  totalPets: number;
  createdAt: string;
  pets: PetResumoClienteDto[];
}

export interface CriarClienteDto {
  // Tutor
  nomeTutor: string;
  email: string;
  senha: string;
  telefone: string | null;
  cidade: string | null;
  estado: string | null;
  // Pet
  nomePet: string;
  especie: Especie;
  raca: string | null;
  dataNascimento: string;
  clubinho: boolean;
  ultimaVacina: string | null;
  ultimoVermifugo: string | null;
}
