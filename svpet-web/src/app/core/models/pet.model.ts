export enum Especie {
  Cachorro = 1,
  Gato = 2,
  Passaro = 3,
  Roedor = 4,
  Reptil = 5,
  Outro = 99
}

export const EspecieLabels: Record<number, string> = {
  1: 'Cachorro', 2: 'Gato', 3: 'Pássaro',
  4: 'Roedor', 5: 'Réptil', 99: 'Outro'
};

export interface PetDto {
  petId: string;
  tutorId: string;
  nome: string;
  especie: Especie;
  especieNome: string;
  raca: string | null;
  dataNascimento: string | null;
  idadeAnos: number | null;
  observacoes: string | null;
  fotoUrl: string | null;
  clubinho: boolean;
  ultimaVacina: string | null;
  ultimoVermifugo: string | null;
  createdAt: string;
}

export interface CriarPetRequest {
  nome: string;
  especie: Especie;
  raca: string | null;
  dataNascimento: string | null;
  observacoes: string | null;
  fotoUrl: string | null;
  clubinho: boolean;
  ultimaVacina: string | null;
  ultimoVermifugo: string | null;
}

export type AtualizarPetRequest = CriarPetRequest;

export interface HistoricoAtendimentoDto {
  agendamentoId: string;
  dataHoraInicio: string;
  servicoNome: string | null;
  precoFixado: number | null;
  status: number;
  observacoesAtendimento: string | null;
  recomendacoesTutor: string | null;
  pesoKg: number | null;
  observacoes: string | null;
}

export const StatusAgendamentoLabels: Record<number, string> = {
  1: 'Pendente',
  2: 'Confirmado',
  3: 'Em Execução',
  4: 'Concluído',
  5: 'Cancelado'
};
