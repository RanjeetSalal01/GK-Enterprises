import { Routes } from '@angular/router';

export const billingRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./invoice-list/invoice-list').then((m) => m.InvoiceList),
  },
  {
    path: 'new',
    loadComponent: () => import('./invoice-form/invoice-form').then((m) => m.InvoiceForm),
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./invoice-form/invoice-form').then((m) => m.InvoiceForm),
  },
];
