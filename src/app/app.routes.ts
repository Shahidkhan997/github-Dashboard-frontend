import { Routes } from '@angular/router';
import { authGuard } from '@Guards/auth.guard';
import { guestGuard } from '@Guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('@Pages/Auth/auth.routes').then((m) => m.routes),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () => import('@Pages/Dashboard/dashboard.routes').then((m) => m.routes),
  },
  { path: '**', redirectTo: '' },
];
