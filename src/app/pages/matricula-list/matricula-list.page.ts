import { Component, inject, signal } from '@angular/core';
import {
  AlertButton,
  AlertController,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { Matricula } from '../../interfaces/matricula';
import { MatriculaService } from '../../providers/matricula.service';
import { UserService } from '../../providers/user.service';

@Component({
  selector: 'app-matricula-list',
  templateUrl: './matricula-list.page.html',
  styleUrls: ['./matricula-list.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonText,
    IonList,
    IonItem,
    IonLabel,
  ],
})
export class MatriculaListPage {
  private matriculaService = inject(MatriculaService);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  user = inject(UserService);

  matriculas = signal<Matricula[]>([]);
  carregando = signal(true);

  periodoLetivo = '1/2027';
  faseMatricula = 'Fase 1: Matrícula';
  viewMode = 'list';

  ionViewWillEnter() {
    this.getMatriculas();
  }

  obterCorStatus(status: string): string {
    switch (status) {
      case 'Matriculado':
      case 'Confirmado': return 'success';
      case 'PreMatricula': return 'tertiary';
      case 'Pedido': return 'warning';
      case 'Indeferido': return 'danger';
      case 'Retirado':
      case 'Retirado-Coordenador': return 'medium';
      default: return 'dark';
    }
  }

  async abrirDetalhes(matricula: Matricula) {
    const horarios = matricula.turma?.horario
      ?.map(h => `• ${h.dia}: ${h.horaInicio} - ${h.horaFim}`)
      .join('\n') ?? 'Não informado';

    const mensagem = [
      `Status: ${matricula.status}`,
      '',
      'Horários:',
      horarios,
    ].join('\n');

    const alert = await this.alertCtrl.create({
      header: `${matricula.turma?.disciplina.codigo} - ${matricula.turma?.codigo}`,
      subHeader: matricula.turma?.disciplina.nome,
      message: mensagem,
      cssClass: 'alerta-detalhes',
      buttons: this.botoesDoAlerta(matricula),
    });
    await alert.present();
  }

  /** Define as ações disponíveis no alerta conforme o status da matrícula. */
  private botoesDoAlerta(matricula: Matricula): AlertButton[] {
    const fechar: AlertButton = { text: 'Fechar', role: 'cancel' };

    if (matricula.status === 'Pedido') {
      // Pedido ainda não processado: o aluno pode retirá-lo, o que o remove da lista.
      return [
        fechar,
        {
          text: 'Retirar',
          role: 'destructive',
          handler: () => {
            this.retirarPedido(matricula);
          },
        },
      ];
    }

    // Demais status: comportamento anterior (confirmar ou retirar alterando o status).
    return [
      fechar,
      {
        text: 'Retirar',
        role: 'destructive',
        handler: () => {
          this.alterarStatus(matricula, 'Retirado');
        },
      },
      {
        text: 'Confirmar',
        role: 'confirm',
        handler: () => {
          this.alterarStatus(matricula, 'Confirmado');
        },
      },
    ];
  }

  private async retirarPedido(matricula: Matricula) {
    if (!matricula.id) {
      this.mostrarToast('Matrícula sem identificador; não é possível retirá-la.', 'danger');
      return;
    }

    try {
      await this.matriculaService.removerMatricula(matricula.id);
      this.matriculas.update(lista => lista.filter(m => m.id !== matricula.id));
      this.mostrarToast(
        `Pedido em ${matricula.turma?.disciplina.codigo} - Turma ${matricula.turma?.codigo} retirado.`,
        'success'
      );
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Não foi possível retirar o pedido.';
      this.mostrarToast(mensagem, 'danger');
    }
  }

  private async alterarStatus(matricula: Matricula, novoStatus: string) {
    if (!matricula.id) {
      this.mostrarToast('Matrícula sem identificador; não é possível alterá-la.', 'danger');
      return;
    }

    this.matriculas.update(lista =>
      lista.map(m => (m.id === matricula.id ? { ...m, status: novoStatus } : m))
    );
    await this.matriculaService.atualizarStatus(matricula.id, novoStatus);
  }

  async getMatriculas() {
    this.carregando.set(true);
    try {
      const username = await this.user.getUsername();
      if (!username) {
        throw new Error('Usuário não autenticado');
      }
      const matriculas = await this.matriculaService.getMatriculas(username);
      this.matriculas.set(matriculas);
    } catch (error) {
      console.error('Erro ao buscar matrículas:', error);
      this.matriculas.set([]);
    } finally {
      this.carregando.set(false);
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