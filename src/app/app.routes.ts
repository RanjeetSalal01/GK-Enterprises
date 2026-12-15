import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/welcome/welcome').then((component) => component.Welcome),
    title: 'Welcome | Gurukripa Smart Billing',
    pathMatch: 'full',
  },
  {
    path: '',
    loadComponent: () =>
      import('./layouts/home/home-layout').then((component) => component.HomeLayout),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./features/home/home').then((component) => component.Home),
        title: 'Home | Gurukripa Smart Billing',
      },
      {
        path: 'create-bill',
        loadComponent: () =>
          import('./features/billing/create-bill').then((component) => component.CreateBill),
        title: 'Create Bill | Gurukripa Smart Billing',
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./features/history/history').then((component) => component.History),
        title: 'History | Gurukripa Smart Billing',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings').then((component) => component.Settings),
        title: 'Settings | Gurukripa Smart Billing',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
