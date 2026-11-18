import { Curso } from "./curso";
import { EstruturaCurricular } from "./estruturaCurricular";
import { PeriodoLetivo } from "./periodoLetivo";

export interface Aluno {
  matricula: string;
  nome: string;
  ira?: number;
  status?: string;
  periodoIngresso?: PeriodoLetivo;
  curso?: Curso;
  curriculo?: EstruturaCurricular
}

export interface AlunoData {
  alunos: Aluno[]
}
