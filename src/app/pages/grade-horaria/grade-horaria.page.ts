import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-grade-horaria',
  templateUrl: './grade-horaria.page.html',
  styleUrls: ['./grade-horaria.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, CommonModule, FormsModule]
})
export class GradeHorariaPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
