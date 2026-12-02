import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Matricula, MatriculaData } from '../interfaces/matricula';
import { Horario, Turma } from '../interfaces/turma';

/** Status que não ocupam a turma: o aluno pode pedir de novo. */
export const STATUS_INATIVOS = ['Retirado', 'Retirado-Coordenador', 'Indeferido'];

@Injectable({
  providedIn: 'root',
})
export class MatriculaService {
  http = inject(HttpClient);

  /**
   * Cache em memória dos dados carregados do JSON.
   * As alterações (novos pedidos, mudanças de status) ficam aqui enquanto o app estiver aberto.
   */
  data: MatriculaData | null = null;

  /** Carga em andamento, compartilhada por chamadas simultâneas (evita baixar o JSON duas vezes). */
  private carregamento: Promise<MatriculaData> | null = null;

  constructor() {}

  // ------------------------------------------------------------------
  // API anterior (mantida com a mesma assinatura e comportamento)
  // ------------------------------------------------------------------

  load(): Observable<MatriculaData> {
    if (this.data) {
      return of(this.data);
    } else {
      return this.http
        .get<MatriculaData>('assets/data/matriculas.json')
        .pipe(map(this.processData, this));
    }
  }

  processData(data: MatriculaData): MatriculaData {
    this.data = data;
    return this.data;
  }

  async getMatriculas(aluno: string): Promise<Matricula[]> {
    // No mockup as matrículas não estão separadas por aluno.
    // Com backend, o parâmetro 'aluno' vai na requisição.
    const data = await this.carregar();
    const matriculas = data.matriculas;

    if (!matriculas) {
      return Promise.reject(new Error('Nenhuma matrícula ou dados indisponíveis.'));
    }

    return [...matriculas];
  }

  async getMatricula(id: string): Promise<Matricula> {
    const data = await this.carregar();
    const matriculas = data.matriculas;

    if (!matriculas) {
      return Promise.reject(new Error('Nenhuma matrícula ou dados indisponíveis.'));
    }

    // Comparação como texto: aceita ids numéricos ou string, como o '==' da versão anterior.
    const matricula = matriculas.find(m => String(m.id) === String(id));
    if (!matricula) {
      return Promise.reject(new Error('Matrícula não encontrada'));
    }
    return matricula;
  }

  // ------------------------------------------------------------------
  // Operações novas
  // ------------------------------------------------------------------

  /**
   * Inclui um pedido de matrícula (status "Pedido") na lista de matrículas do aluno.
   * Rejeita se já houver pedido ativo na mesma turma, em outra turma da mesma
   * disciplina ou em turma com choque de horário.
   */
  async adicionarMatricula(aluno: string, turma: Turma): Promise<Matricula> {
    if (!turma.id) {
      throw new Error('Turma inválida.');
    }

    const data = await this.carregar();
    const matriculas = data.matriculas ?? [];
    const ativas = matriculas.filter(m => !STATUS_INATIVOS.includes(m.status));

    if (ativas.some(m => m.turma?.id === turma.id)) {
      throw new Error('Você já possui pedido ou matrícula nesta turma.');
    }

    const mesmaDisciplina = ativas.find(m => m.turma?.disciplina.codigo === turma.disciplina.codigo);
    if (mesmaDisciplina) {
      throw new Error(
        `Você já possui pedido ou matrícula em ${turma.disciplina.codigo} (Turma ${mesmaDisciplina.turma.codigo}).`
      );
    }

    const conflito = ativas.find(m => temChoqueDeHorario(m.turma?.horario, turma.horario));
    if (conflito) {
      throw new Error(
        `Choque de horário com ${conflito.turma.disciplina.codigo} - Turma ${conflito.turma.codigo}.`
      );
    }

    const nova: Matricula = {
      id: gerarId(),
      turma,
      status: 'Pedido',
    };

    this.data = { ...data, matriculas: [...matriculas, nova] };
    return nova;
  }

  /** Altera o status de uma matrícula (ex.: "Confirmado", "Retirado"). */
  async atualizarStatus(id: string, novoStatus: string): Promise<void> {
    const data = await this.carregar();
    this.data = {
      ...data,
      matriculas: (data.matriculas ?? []).map(m =>
        String(m.id) === String(id) ? { ...m, status: novoStatus } : m
      ),
    };
  }

  /**
   * Remove a matrícula da lista do aluno.
   * Usado para retirar pedidos que ainda não foram processados (status "Pedido").
   */
  async removerMatricula(id: string): Promise<void> {
    const data = await this.carregar();
    const matriculas = data.matriculas ?? [];

    if (!matriculas.some(m => String(m.id) === String(id))) {
      return Promise.reject(new Error('Matrícula não encontrada'));
    }

    this.data = {
      ...data,
      matriculas: matriculas.filter(m => String(m.id) !== String(id)),
    };
  }

  // ------------------------------------------------------------------
  // Interno
  // ------------------------------------------------------------------

  /** Versão em Promise do load(), usada pelos métodos async. */
  private carregar(): Promise<MatriculaData> {
    if (this.data) {
      return Promise.resolve(this.data);
    }
    if (!this.carregamento) {
      // Depois de terminar (com sucesso ou erro) a carga é liberada:
      // no sucesso o cache 'data' já está preenchido; no erro, a próxima chamada tenta de novo.
      this.carregamento = firstValueFrom(this.load()).finally(() => {
        this.carregamento = null;
      });
    }
    return this.carregamento;
  }
}

/** Dois conjuntos de horários chocam se algum par cai no mesmo dia com intervalos sobrepostos. */
function temChoqueDeHorario(a: Horario[] = [], b: Horario[] = []): boolean {
  // Horários no formato "HH:MM" podem ser comparados como texto.
  return a.some(x =>
    b.some(y => x.dia === y.dia && x.horaInicio < y.horaFim && y.horaInicio < x.horaFim)
  );
}

function gerarId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}