import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';

export const routes: Routes = [
  { path: 'signin', component: LoginComponent, title: 'Sign in | GitHub Dashboard' },
  { path: '**', redirectTo: 'signin' },
];
