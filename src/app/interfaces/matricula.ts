import { Aluno } from "./aluno";
import { Turma } from "./turma";

export interface Matricula {
  id?: string;
  aluno?: Aluno;
  turma: Turma;
  status: string;
  prioridade?: number;
  data?: string;
  motivoIndeferimento?: string;
}

export interface MatriculaData {
  matriculas: Matricula[]
}
