import { Routes } from '@angular/router';
import { TabsPage } from './tabs-page';

export const TABS_ROUTES: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'lista-matricula',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../matricula-list/matricula-list.page').then(m => m.MatriculaListPage),
          }
        ],
      },
      {
        path: 'grade-horaria',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../grade-horaria/grade-horaria.page').then(m => m.GradeHorariaPage),
          }
        ],
      },
      {
        path: 'curriculo',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../curriculo/curriculo.page').then(m => m.CurriculoPage),
          }
        ],
      },
      {
        path: 'lista-oferta',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../lista-oferta/lista-oferta.page').then(m => m.ListaOfertaPage),
          }
        ],
      },
/*      
      {
        path: 'schedule',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../schedule/schedule').then(m => m.SchedulePage),
          },
          {
            path: 'session/:sessionId',
            loadComponent: () =>
              import('../session-detail/session-detail').then(
                m => m.SessionDetailPage
              ),
          },
        ],
      },
      {
        path: 'speakers',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../speaker-list/speaker-list').then(
                m => m.SpeakerListPage
              ),
          },
          {
            path: 'session/:sessionId',
            loadComponent: () =>
              import('../session-detail/session-detail').then(
                m => m.SessionDetailPage
              ),
          },
          {
            path: 'speaker-details/:speakerId',
            loadComponent: () =>
              import('../speaker-detail/speaker-detail').then(
                m => m.SpeakerDetailPage
              ),
          },
        ],
      },
      {
        path: 'map',
        loadComponent: () => import('../map/map').then(m => m.MapPage),
      },
      {
        path: 'about',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('../about/about').then(m => m.AboutPage),
          },
        ],
      },
*/      
      {
        path: '',
        redirectTo: '/app/tabs/lista-matricula',
        pathMatch: 'full',
      },
    ],
  },
];
