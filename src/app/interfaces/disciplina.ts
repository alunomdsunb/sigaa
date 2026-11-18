import { Aluno } from "./aluno";
import { Unidade } from "./unidade";

export interface Disciplina {
  codigo: string;
  nome: string;
  cargaHorariaTotal?: number;
  modalidade?: string;
  unidade?: Unidade;
  cargaHoraria?: CargaHoraria;
}

export interface CargaHoraria {
    teorica?: number,
    pratica?: number,
    extensionista?: number
}

export interface DisciplinaData {
  disciplinas: Disciplina[]
}
