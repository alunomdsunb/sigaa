import { Aluno } from "./aluno";

export interface Unidade {
  codigo: string;
  nome: string;
  tipo?: string;
  campus?: string;
}