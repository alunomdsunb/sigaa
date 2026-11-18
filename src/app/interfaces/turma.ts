import { Disciplina } from "./disciplina";
import { PeriodoLetivo } from "./periodoLetivo";
import { Professor } from "./professor";

export interface Turma {
  id?: string;
  disciplina: Disciplina;
  periodoLetivo?: PeriodoLetivo;
  codigo: string;
  vagasOfertadas?: number;
  vagasOcupadas?: number;
  vagasDisponiveis?: number;
  horario?: Horario[];
  professor?: Professor[];
}

export interface Horario {
  dia: string;
  horaInicio: string;
  horaFim: string
}

export interface TurmaData {
  turmas: Turma[]
}
