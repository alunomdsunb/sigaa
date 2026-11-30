import { Injectable, inject } from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Matricula, MatriculaData } from '../interfaces/matricula';

@Injectable({
  providedIn: 'root',
})
export class MatriculaService {
  http = inject(HttpClient);

  data: MatriculaData | null = null;

  constructor() {
  }

  load() {
      if (this.data) {
        return of(this.data);
      } else {
        return this.http
          .get<MatriculaData>('assets/data/matriculas.json')
          .pipe(map(this.processData, this));
      }
  }

  processData(data: MatriculaData): MatriculaData {
      // just some good 'ol JS fun with objects and arrays
      // build up the data by linking speakers to sessions
      this.data = data;
      return this.data;
  }

  async getMatriculas(aluno: string): Promise<Matricula[]> {
    // 1. Aguarda a Promise do RxJS resolver usando 'firstValueFrom'
    // Isso garante que o JSON seja baixado antes de prosseguir
    const matriculas = await firstValueFrom(this.load().pipe(map((data: MatriculaData) => data.matriculas)));

    if (!matriculas) {
      return Promise.reject(new Error('Nenhuma matrícula ou dados indisponíveis.'));
    }

    if (matriculas) {
      return matriculas;
    }

    return Promise.reject(new Error('Aluno não encontrado'));
  }

  async getMatricula(id: string): Promise<Matricula> {
    // 1. Aguarda a Promise do RxJS resolver usando 'firstValueFrom'
    // Isso garante que o JSON seja baixado antes de prosseguir
    const matriculas = await firstValueFrom(this.load().pipe(map((data: MatriculaData) => data.matriculas)));

    if (!matriculas) {
      return Promise.reject(new Error('Nenhuma matrícula ou dados indisponíveis.'));
    }

    if (matriculas) {
      for(var i = 0; i < matriculas.length; i++) {
        if(matriculas[i].id == id) {
          return matriculas[i];
        }
      }
    }

    return Promise.reject(new Error('Matrícula não encontrada'));
  }

}
