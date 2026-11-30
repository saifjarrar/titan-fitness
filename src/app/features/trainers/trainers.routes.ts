import { Routes } from '@angular/router';

export const TRAINER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/trainers/trainers').then(m => m.Trainers)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/trainer-details/trainer-details').then(m => m.TrainerDetails)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./components/trainer-details/trainer-details').then(m => m.TrainerDetails)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/trainer-details/trainer-details').then(m => m.TrainerDetails)
  }
];
