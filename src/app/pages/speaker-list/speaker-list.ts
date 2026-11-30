import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonAvatar,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Speaker } from '../../interfaces/conference.interfaces';
import { ConferenceService } from '../../providers/conference.service';
import { Matricula } from '../../interfaces/matricula';
import { MatriculaService } from '../../providers/matricula.service';
import { UserService } from '../../providers/user.service';

@Component({
    selector: 'page-speaker-list',
    templateUrl: 'speaker-list.html',
    styleUrls: ['./speaker-list.scss'],
    imports: [
        IonHeader,
        IonToolbar,
        IonButtons,
        IonMenuButton,
        IonTitle,
        IonContent,
        IonGrid,
        IonRow,
        IonCol,
        IonCard,
        IonCardHeader,
        IonItem,
        IonAvatar,
        IonLabel,
        IonCardContent,
        IonList,
        IonText,
        RouterLink,
    ]
})
export class SpeakerListPage {
  private confData = inject(ConferenceService);
  private matriculaService = inject(MatriculaService);

  speakers = signal<Speaker[]>([]);

  matriculas = signal<Matricula[]>([]);
  carregando = signal(true);
  user = inject(UserService);
  private alertCtrl = inject(AlertController);

  periodoLetivo = '1/2027';
  faseMatricula = 'Fase 1: Matrícula';
  viewMode = 'list';

  ionViewWillEnter() {
    this.getMatriculas();
  }

  obterCorStatus(status: string): string {
    switch (status) {
      case 'Matriculado': return 'success';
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
      'Status: ${matricula.status}',
      '',
      'Horários:',
      horarios,
    ].join('\n');

    const alert = await this.alertCtrl.create({
      header: `${matricula.turma?.disciplina.codigo} - ${matricula.turma?.codigo}`,
      subHeader: matricula.turma?.disciplina.nome,
      message: mensagem,
      cssClass: 'alerta-detalhes',
      buttons: ['Fechar'],
    });
    await alert.present();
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
      console.log(this.matriculas());
    } catch (error) {
      console.error('Erro ao buscar aluno:', error);
      this.matriculas.set([]);
    } finally {
      this.carregando.set(false);
    }
  }
  
}
