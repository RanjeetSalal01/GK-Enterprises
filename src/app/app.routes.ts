import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/welcome/welcome').then((m) => m.Welcome),
    title: 'Welcome | Gurukripa Smart Billing',
    pathMatch: 'full',
  },
  {
    path: '',
    loadComponent: () => import('./layouts/home/home-layout').then((m) => m.HomeLayout),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
      },
      {
        path: 'create-bill',
        loadComponent: () =>
          import('./features/billing/create-bill/create-bill').then((m) => m.CreateBill),
      },
      {
        path: 'product',
        loadChildren: () =>
          import('./features/product/product.routes').then((m) => m.productRoutes),
      },
      {
        path: 'customer',
        loadChildren: () =>
          import('./features/customer/customer.routes').then((m) => m.customerRouts),
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
