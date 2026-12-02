import { Component, inject, signal } from '@angular/core';
import {
  AlertController,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonMenuButton,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  businessOutline,
  checkmarkCircle,
  hourglassOutline,
  timeOutline,
} from 'ionicons/icons';
import { Turma } from '../../interfaces/turma';
import { Unidade } from '../../interfaces/unidade';
import { MatriculaService, STATUS_INATIVOS } from '../../providers/matricula.service';
import { TurmaService } from '../../providers/turma.service';
import { UserService } from '../../providers/user.service';

@Component({
  selector: 'app-lista-oferta',
  templateUrl: './lista-oferta.page.html',
  styleUrls: ['./lista-oferta.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonSearchbar,
    IonContent,
    IonList,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonToggle,
    IonSpinner,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonIcon,
    IonBadge,
    IonButton,
  ],
})
export class ListaOfertaPage {
  private turmaService = inject(TurmaService);
  private matriculaService = inject(MatriculaService);
  private user = inject(UserService);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  // Resultado da pesquisa
  turmas = signal<Turma[]>([]);
  unidades = signal<Unidade[]>([]);
  carregando = signal(true);

  // Ids das turmas que o aluno já pediu (pedido ativo)
  turmasSolicitadas = signal<Set<string>>(new Set());
  // Id da turma cujo pedido está sendo enviado (desabilita o botão)
  adicionando = signal<string | null>(null);

  // Filtros
  termo = signal('');
  unidade = signal('');
  somenteComVagas = signal(false);

  // Evita que uma resposta antiga sobrescreva uma pesquisa mais nova
  private pesquisaAtual = 0;

  constructor() {
    addIcons({ addCircleOutline, businessOutline, checkmarkCircle, hourglassOutline, timeOutline });
  }

  async ionViewWillEnter() {
    this.carregarUnidades();
    this.carregarSolicitadas();
    await this.pesquisar();
  }

  // ---------- Filtros ----------

  onTermoChange(event: CustomEvent) {
    this.termo.set(event.detail.value ?? '');
    this.pesquisar();
  }

  onUnidadeChange(event: CustomEvent) {
    this.unidade.set(event.detail.value ?? '');
    this.pesquisar();
  }

  onSomenteComVagasChange(event: CustomEvent) {
    this.somenteComVagas.set(!!event.detail.checked);
    this.pesquisar();
  }

  limparFiltros() {
    this.termo.set('');
    this.unidade.set('');
    this.somenteComVagas.set(false);
    this.pesquisar();
  }

  temFiltro(): boolean {
    return !!this.termo() || !!this.unidade() || this.somenteComVagas();
  }

  async pesquisar() {
    const id = ++this.pesquisaAtual;
    this.carregando.set(true);
    try {
      const turmas = await this.turmaService.pesquisar({
        termo: this.termo(),
        unidade: this.unidade(),
        somenteComVagas: this.somenteComVagas(),
      });
      if (id === this.pesquisaAtual) {
        this.turmas.set(turmas);
      }
    } catch (error) {
      console.error('Erro ao pesquisar turmas:', error);
      if (id === this.pesquisaAtual) {
        this.turmas.set([]);
        this.mostrarToast('Não foi possível carregar a lista de oferta.', 'danger');
      }
    } finally {
      if (id === this.pesquisaAtual) {
        this.carregando.set(false);
      }
    }
  }

  // ---------- Exibição ----------

  cargaHoraria(turma: Turma): number {
    // Sem carga horária cadastrada, estima 30h por bloco semanal de 2h (15 semanas)
    return turma.disciplina.cargaHorariaTotal ?? (turma.horario?.length ?? 0) * 30;
  }

  temVagas(turma: Turma): boolean {
    return (turma.vagasDisponiveis ?? 0) > 0;
  }

  jaSolicitada(turma: Turma): boolean {
    return !!turma.id && this.turmasSolicitadas().has(turma.id);
  }

  // ---------- Pedido de matrícula ----------

  async solicitarMatricula(turma: Turma) {
    const horarios = turma.horario
      ?.map(h => `• ${h.dia}: ${h.horaInicio} - ${h.horaFim}`)
      .join('\n') ?? 'A definir';

    const alert = await this.alertCtrl.create({
      header: 'Solicitar matrícula',
      subHeader: `${turma.disciplina.codigo} - ${turma.disciplina.nome} (Turma ${turma.codigo})`,
      message: `Horários:\n${horarios}`,
      cssClass: 'alerta-detalhes',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Solicitar',
          role: 'confirm',
          handler: () => {
            this.confirmarSolicitacao(turma);
          },
        },
      ],
    });
    await alert.present();
  }

  private async confirmarSolicitacao(turma: Turma) {
    if (!turma.id) return;

    this.adicionando.set(turma.id);
    try {
      const username = await this.user.getUsername();
      if (!username) {
        throw new Error('Usuário não autenticado.');
      }

      await this.matriculaService.adicionarMatricula(username, turma);

      this.turmasSolicitadas.update(ids => new Set(ids).add(turma.id!));
      this.mostrarToast(
        `Pedido de matrícula em ${turma.disciplina.codigo} - Turma ${turma.codigo} incluído na sua lista de matrículas.`,
        'success'
      );
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Não foi possível solicitar a matrícula.';
      this.mostrarToast(mensagem, 'danger');
    } finally {
      this.adicionando.set(null);
    }
  }

  // ---------- Carregamentos auxiliares ----------

  private async carregarUnidades() {
    try {
      this.unidades.set(await this.turmaService.listarUnidades());
    } catch (error) {
      console.error('Erro ao carregar unidades:', error);
    }
  }

  private async carregarSolicitadas() {
    try {
      const username = await this.user.getUsername();
      if (!username) return;

      const matriculas = await this.matriculaService.getMatriculas(username);
      const ids = matriculas
        .filter(m => !STATUS_INATIVOS.includes(m.status) && m.turma?.id)
        .map(m => m.turma.id!);

      this.turmasSolicitadas.set(new Set(ids));
    } catch (error) {
      console.error('Erro ao carregar matrículas do aluno:', error);
    }
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 3000,
      position: 'bottom',
    });
    await toast.present();
  }
}
