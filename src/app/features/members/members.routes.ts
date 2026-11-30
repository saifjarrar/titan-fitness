import { Routes } from '@angular/router';

export const MEMBERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/members/members').then(m => m.Members)
  },
  {
    path: ':id/freeze',
    loadComponent: () =>
      import('./components/freeze-membership/freeze-membership').then(m => m.FreezeMembership)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/member-profile/member-profile').then(m => m.MemberProfile)
  }
];
