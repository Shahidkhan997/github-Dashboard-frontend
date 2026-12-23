import { BreakpointObserver } from '@angular/cdk/layout';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '@Services/auth.service';
import { ToastserviceService } from '@Services/toastservice.service';

@Component({
  selector: 'app-dashboard-layout',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.css',
})
export class DashboardLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastserviceService);

  readonly session = this.auth.session;
  readonly links = [
    { text: 'Overview', icon: 'dashboard', link: '/dashboard' },
    { text: 'Explore data', icon: 'table_chart', link: '/explore' },
    { text: 'Profile', icon: 'person', link: '/profile' },
  ];

  /** On small screens the menu opens over the page and closes after a choice. */
  readonly isSmall = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 768px)')
      .pipe(map((result) => result.matches)),
    { initialValue: false }
  );

  closeIfSmall(menu: MatSidenav): void {
    if (this.isSmall()) menu.close();
  }

  signOut(): void {
    this.auth.signOut().subscribe({
      next: () => this.router.navigate(['/auth/signin']),
      error: (error: HttpErrorResponse) => this.toast.requestFailed(error),
    });
  }
}
