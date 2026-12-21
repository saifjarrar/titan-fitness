import { Routes } from '@angular/router';

export const CLASS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/classes/classes').then(m => m.Classes)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/class-details/class-details').then(m => m.ClassDetails)
  },
  {
    path: 'book-session-member',
    loadComponent: () =>
      import('./components/book-session-member/book-session-member').then(m => m.BookSessionMember)
  },
  {
    path: ':id/book',
    loadComponent: () =>
      import('./components/book-session/book-session').then(m => m.BookSession)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./components/class-details/class-details').then(m => m.ClassDetails)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/class-details/class-details').then(m => m.ClassDetails)
  }
];
