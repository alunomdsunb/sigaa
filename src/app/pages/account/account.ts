import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonNote,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  cloudOfflineOutline,
  documentTextOutline,
  lockClosedOutline,
  logOutOutline,
  schoolOutline,
} from 'ionicons/icons';

import { UserService } from '../../providers/user.service';
import { AlunoService } from '../../providers/aluno.service';
import { Aluno } from '../../interfaces/aluno';

type TomStatus = 'positivo' | 'alerta' | 'negativo' | 'neutro';

const STATUS: Record<string, { rotulo: string; tom: TomStatus }> = {
  ativo: { rotulo: 'Ativo', tom: 'positivo' },
  formando: { rotulo: 'Formando', tom: 'positivo' },
  formado: { rotulo: 'Formado', tom: 'neutro' },
  concluido: { rotulo: 'Concluído', tom: 'neutro' },
  trancado: { rotulo: 'Trancado', tom: 'alerta' },
  suspenso: { rotulo: 'Suspenso', tom: 'alerta' },
  cancelado: { rotulo: 'Cancelado', tom: 'negativo' },
  desligado: { rotulo: 'Desligado', tom: 'negativo' },
};

const PARTICULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

/** "ENGENHARIA DE REDES" -> "Engenharia de Redes" */
function capitalizar(texto: string): string {
  return texto
    .toLocaleLowerCase('pt-BR')
    .split(/\s+/)
    .map((p, i) =>
      i > 0 && PARTICULAS.has(p) ? p : p.charAt(0).toLocaleUpperCase('pt-BR') + p.slice(1),
    )
    .join(' ');
}

@Component({
  selector: 'page-account',
  templateUrl: 'account.html',
  styleUrls: ['./account.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonIcon,
    IonButton,
    IonSkeletonText,
  ],
})
export class AccountPage implements OnInit {
  private router = inject(Router);
  private user = inject(UserService);
  private alunoService = inject(AlunoService);

  aluno = signal<Aluno | null>(null);
  carregando = signal(true);

  /** Nome em caixa mista: "RICARDO PUTTINI" -> "Ricardo Puttini" */
  nomeExibicao = computed(() => capitalizar(this.aluno()?.nome ?? ''));

  /** Iniciais do primeiro e do último nome: "RP" */
  iniciais = computed(() => {
    const partes = (this.aluno()?.nome ?? '')
      .split(/\s+/)
      .filter(p => p && !PARTICULAS.has(p.toLowerCase()));
    if (partes.length === 0) return '';
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return (primeira + ultima).toUpperCase();
  });

  /** Formato usado pela UnB: "242014328" -> "24/2014328" */
  matriculaFormatada = computed(() => {
    const m = this.aluno()?.matricula ?? '';
    return m.length > 2 ? `${m.slice(0, 2)}/${m.slice(2)}` : m;
  });

  /** IRA com quatro casas decimais e vírgula: 4.2 -> "4,2000" */
  iraFormatado = computed(() => (this.aluno()?.ira ?? 0).toFixed(4).replace('.', ','));

  /** Posição do IRA na escala de 0 a 5, limitada entre 0% e 100% */
  iraPercentual = computed(() => Math.min(100, Math.max(0, ((this.aluno()?.ira ?? 0) / 5) * 100)));

  cursoExibicao = computed(() => capitalizar(this.aluno()?.curso?.nome ?? ''));

  /** Código do currículo no formato do SIGAA: "6351/2" */
  curriculoExibicao = computed(() => {
    const curso = this.aluno()?.curso?.codigo;
    const curriculo = this.aluno()?.curriculo?.codigo;
    if (!curriculo) return '';
    return curso ? `${curso}/${curriculo}` : curriculo;
  });

  statusInfo = computed(() => {
    const chave = (this.aluno()?.status ?? '').toLowerCase();
    return STATUS[chave] ?? { rotulo: capitalizar(chave), tom: 'neutro' as TomStatus };
  });

  constructor() {
    addIcons({
      schoolOutline,
      documentTextOutline,
      calendarOutline,
      lockClosedOutline,
      logOutOutline,
      cloudOfflineOutline,
    });
  }

  ngOnInit() {
    this.getAluno();
  }

  async getAluno() {
    this.carregando.set(true);
    try {
      const username = await this.user.getUsername();
      if (!username) {
        throw new Error('Usuário não autenticado');
      }
      const aluno = await this.alunoService.getAluno(username);
      this.aluno.set(aluno);
    } catch (error) {
      console.error('Erro ao buscar aluno:', error);
      this.aluno.set(null);
    } finally {
      this.carregando.set(false);
    }
  }

  logout() {
    this.user.logout();
    this.router.navigateByUrl('/login');
  }
}
