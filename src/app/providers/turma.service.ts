import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Turma, TurmaData } from '../interfaces/turma';
import { Unidade } from '../interfaces/unidade';

/**
 * Filtros da pesquisa de turmas. Todos são opcionais;
 * filtros vazios não restringem o resultado.
 */
export interface FiltroTurma {
  /** codigo da unidade (ex.: "ENE") ou parte do nome (ex.: "Física"). */
  unidade?: string;
  /** Código (ex.: "MAT0025") ou parte do nome da disciplina (ex.: "calculo"). */
  termo?: string;
  /** Quando true, retorna apenas turmas com vagas disponíveis. */
  somenteComVagas?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class TurmaService {
  private http = inject(HttpClient);

  /** Cache da carga do JSON; a mesma Promise é reaproveitada por chamadas simultâneas. */
  private carregamento: Promise<Turma[]> | null = null;

  /** Retorna todas as turmas ofertadas. */
  getTurmas(): Promise<Turma[]> {
    return this.carregar();
  }

  /** Busca uma turma pelo id. */
  async getTurma(id: string): Promise<Turma> {
    const turmas = await this.carregar();
    const turma = turmas.find(t => t.id === id);
    if (!turma) {
      throw new Error('Turma não encontrada');
    }
    return turma;
  }

  /**
   * Pesquisa turmas por unidade, código ou parte do nome da disciplina.
   * A comparação ignora maiúsculas/minúsculas e acentos.
   */
  async pesquisar(filtro: FiltroTurma = {}): Promise<Turma[]> {
    const turmas = await this.carregar();
    const unidade = normalizar(filtro.unidade);
    const termo = normalizar(filtro.termo);

    return turmas
      .filter(t => {
        const disciplina = t.disciplina;

        if (unidade) {
          const codigo = normalizar(disciplina.unidade?.codigo);
          const nome = normalizar(disciplina.unidade?.nome);
          if (codigo !== unidade && !nome.includes(unidade)) {
            return false;
          }
        }

        if (termo) {
          const codigo = normalizar(disciplina.codigo);
          const nome = normalizar(disciplina.nome);
          if (!codigo.includes(termo) && !nome.includes(termo)) {
            return false;
          }
        }

        if (filtro.somenteComVagas && (t.vagasDisponiveis ?? 0) <= 0) {
          return false;
        }

        return true;
      })
      .sort(
        (a, b) =>
          a.disciplina.nome.localeCompare(b.disciplina.nome, 'pt-BR') ||
          a.codigo.localeCompare(b.codigo, 'pt-BR')
      );
  }

  /** Lista as unidades que têm turmas ofertadas (útil para montar o filtro). */
  async listarUnidades(): Promise<Unidade[]> {
    const turmas = await this.carregar();
    const porcodigo = new Map<string, Unidade>();

    for (const t of turmas) {
      const unidade = t.disciplina.unidade;
      if (unidade?.codigo && !porcodigo.has(unidade.codigo)) {
        porcodigo.set(unidade.codigo, unidade);
      }
    }

    return [...porcodigo.values()].sort((a, b) =>
      (a.nome ?? '').localeCompare(b.nome ?? '', 'pt-BR')
    );
  }

  private carregar(): Promise<Turma[]> {
    if (!this.carregamento) {
      this.carregamento = firstValueFrom(
        this.http.get<TurmaData>('assets/data/turmas.json')
      )
        .then(data =>
          (data.turmas ?? []).map(t => ({
            ...t,
            vagasDisponiveis:
              t.vagasDisponiveis ??
              Math.max(0, (t.vagasOfertadas ?? 0) - (t.vagasOcupadas ?? 0)),
          }))
        )
        .catch(error => {
          // Permite tentar de novo na próxima chamada.
          this.carregamento = null;
          throw error;
        });
    }
    return this.carregamento;
  }
}

/** Remove acentos, espaços nas pontas e padroniza em maiúsculas. */
function normalizar(texto?: string): string {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase();
}
