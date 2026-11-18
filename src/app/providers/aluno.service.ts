import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { UserData, UserOptions } from '../interfaces/user-options';
import { firstValueFrom, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Aluno, AlunoData } from '../interfaces/aluno';

@Injectable({
  providedIn: 'root',
})
export class AlunoService {
  storage = inject(Storage);
  http = inject(HttpClient);

  favorites: string[] = [];
  HAS_LOGGED_IN = 'hasLoggedIn';
  HAS_SEEN_TUTORIAL = 'hasSeenTutorial';
  data: AlunoData | null = null;

  constructor() {
//    this.getAlunos().subscribe();
  }

  load() {
      if (this.data) {
        return of(this.data);
      } else {
        return this.http
          .get<AlunoData>('assets/data/alunos.json')
          .pipe(map(this.processData, this));
      }
  }

  processData(data: AlunoData): AlunoData {
      // just some good 'ol JS fun with objects and arrays
      // build up the data by linking speakers to sessions
      this.data = data;
      return this.data;
  }

  async getAluno(id: string): Promise<Aluno> {
    // 1. Aguarda a Promise do RxJS resolver usando 'firstValueFrom'
    // Isso garante que o JSON seja baixado antes de prosseguir
    const alunos = await firstValueFrom(this.load().pipe(map((data: AlunoData) => data.alunos)));

    if (!alunos) {
      return Promise.reject(new Error('Nenhum aluno cadastrado ou dados indisponíveis.'));
    }

    // 2. Busca o aluno na lista agora preenchida
    const aluno = alunos.find(a => a.matricula === id);

    // 3. Se encontrar, retorna. Se não, rejeita.
    if (aluno) {
      return aluno;
    }

    return Promise.reject(new Error('Aluno não encontrado'));
  }

}
