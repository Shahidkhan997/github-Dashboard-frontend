import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from '@Layouts/dashboard-layout/dashboard-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        title: 'Overview | GitHub Dashboard',
        loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'explore',
        title: 'Explore data | GitHub Dashboard',
        loadComponent: () => import('./repos/repos.component').then((m) => m.ReposComponent),
      },
      {
        path: 'repositories/:repoId',
        title: 'Repository | GitHub Dashboard',
        loadComponent: () =>
          import('./repo-detail/repo-detail.component').then((m) => m.RepoDetailComponent),
      },
      {
        path: 'profile',
        title: 'Profile | GitHub Dashboard',
        loadComponent: () => import('./profile/profile.component').then((m) => m.ProfileComponent),
      },
    ],
  },
];
