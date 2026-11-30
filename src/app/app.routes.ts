import { Routes } from '@angular/router';
import { canDeactivateSupportPage } from './providers/can-deactivate-support.guard';
import { checkTutorialGuard } from './providers/check-tutorial.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/tutorial',
    pathMatch: 'full',
  },
  {
    path: 'account',
    loadComponent: () =>
      import('./pages/account/account').then(m => m.AccountPage),
  },
  {
    path: 'support',
    loadComponent: () =>
      import('./pages/support/support').then(m => m.SupportPage),
    canDeactivate: [canDeactivateSupportPage],
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginPage),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/signup/signup').then(m => m.SignupPage),
  },
  {
    path: 'app',
    loadChildren: () =>
      import('./pages/tabs-page/routes').then(m => m.TABS_ROUTES),
  },
  {
    path: 'tutorial',
    loadComponent: () =>
      import('./pages/tutorial/tutorial').then(m => m.TutorialPage),
    canMatch: [checkTutorialGuard],
  },
  {
    path: 'matricula-list',
    loadComponent: () => import('./pages/matricula-list/matricula-list.page').then( m => m.MatriculaListPage)
  },
  {
    path: 'matricula-list',
    loadComponent: () => import('./pages/matricula-list/matricula-list.page').then( m => m.MatriculaListPage)
  },
  {
    path: 'curriculo',
    loadComponent: () => import('./pages/curriculo/curriculo.page').then( m => m.CurriculoPage)
  },
  {
    path: 'grade-horaria',
    loadComponent: () => import('./pages/grade-horaria/grade-horaria.page').then( m => m.GradeHorariaPage)
  },
  {
    path: 'lista-oferta',
    loadComponent: () => import('./pages/lista-oferta/lista-oferta.page').then( m => m.ListaOfertaPage)
  },
];
