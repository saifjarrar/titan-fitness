import { Routes } from '@angular/router';

export const PLAN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/plans/plans').then(m => m.Plans)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./components/plan-details/plan-details').then(m => m.PlanDetails)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./components/plan-details/plan-details').then(m => m.PlanDetails)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./components/plan-details/plan-details').then(m => m.PlanDetails)
  }
];
