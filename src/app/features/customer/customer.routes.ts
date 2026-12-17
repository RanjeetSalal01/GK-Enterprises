import { Routes } from '@angular/router';

export const customerRouts: Routes = [
  {
    path: '',
    loadComponent: () => import('./customer-list/customer-list').then((m) => m.CustomerList),
  },
  {
    path: 'new',
    loadComponent: () => import('./customer-form/customer-form').then((m) => m.CustomerForm),
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./customer-form/customer-form').then((m) => m.CustomerForm),
  },
];
