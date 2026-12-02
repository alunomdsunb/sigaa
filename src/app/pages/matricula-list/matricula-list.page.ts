import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, IonText, AlertController, IonList, IonItem, IonLabel, AlertButton } from '@ionic/angular';
import { Matricula } from '../../interfaces/matricula';
import { MatriculaService } from '../../providers/matricula.service';
import { UserService } from '../../providers/user.service';

@Component({
  selector: 'app-matricula-list',
  templateUrl: './matricula-list.page.html',
  styleUrls: ['./matricula-list.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, IonText, IonList, IonItem, IonLabel, CommonModule, FormsModule]
})
export class MatriculaListPage implements OnInit {

  private matriculaService = inject(MatriculaService);

  constructor() { }

  ngOnInit() {
  }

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
      case 'Confirmado': return 'success';
      case 'PreMatricula': return 'tertiary';
      case 'Pedido': return 'warning';
      case 'Indeferido': return 'danger';
      case 'Retirado': return 'danger';
      case 'Retirado-Coordenador': return 'medium';
      default: return 'dark';
    }
  }

  
  
  async abrirDetalhes(matricula: Matricula) {
    const horarios = matricula.turma?.horario
      ?.map(h => `• ${h.dia}: ${h.horaInicio} - ${h.horaFim}`)
      .join('\n') ?? 'Não informado';

    const mensagem = [
      'Status: '+matricula.status,
      '',
      'Horários:',
      horarios,
    ].join('\n');

    const botoes: AlertButton[] = [{ text: 'Fechar', role: 'cancel' }];

    if (matricula.status !== 'Retirado') {
      botoes.push({
        text: 'Retirar',
        role: 'destructive',
        handler: () => this.alterarStatus(matricula, 'Retirado'),
      });
    }
    if (matricula.status !== 'Confirmado') {
      botoes.push({
        text: 'Confirmar',
        role: 'confirm',
        handler: () => this.alterarStatus(matricula, 'Confirmado'),
      });
    }

    const alert = await this.alertCtrl.create({
      header: `${matricula.turma?.disciplina.codigo} - ${matricula.turma?.codigo}`,
      subHeader: matricula.turma?.disciplina.nome,
      message: mensagem,
      cssClass: 'alerta-detalhes',
      buttons: botoes,
    });
    await alert.present();
  }

  private alterarStatus(matricula: Matricula, novoStatus: string) {
    this.matriculas.update(lista =>
      lista.map(m => (m.id === matricula.id ? { ...m, status: novoStatus } : m))
    );
//    this.matriculaService.atualizarStatus(matricula.id, novoStatus);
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
