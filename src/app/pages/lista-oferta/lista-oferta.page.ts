import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-lista-oferta',
  templateUrl: './lista-oferta.page.html',
  styleUrls: ['./lista-oferta.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, CommonModule, FormsModule]
})
export class ListaOfertaPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
