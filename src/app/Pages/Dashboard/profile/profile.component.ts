import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { filter, switchMap, tap } from 'rxjs';
import { ConfirmRemoveGithubModalComponent } from '@Components/confirm-remove-github-modal/confirm-remove-github-modal.component';
import { PageTitleComponent } from '@Components/page-title/page-title.component';
import { ProfileRowComponent } from '@Components/profile-row/profile-row.component';
import { AuthService } from '@Services/auth.service';
import { GithubService } from '@Services/github.service';
import { ToastserviceService } from '@Services/toastservice.service';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, MatButtonModule, MatCardModule, PageTitleComponent, ProfileRowComponent],
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly github = inject(GithubService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastserviceService);

  readonly session = this.auth.session;
  readonly disconnecting = signal(false);

  disconnect(): void {
    this.dialog
      .open(ConfirmRemoveGithubModalComponent, { width: '420px' })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        tap(() => this.disconnecting.set(true)),
        switchMap(() => this.github.disconnect())
      )
      .subscribe({
        next: () => {
          this.auth.clear();
          this.toast.successMessage('GitHub disconnected and your data deleted');
          this.router.navigate(['/auth/signin']);
        },
        error: (error: HttpErrorResponse) => {
          this.disconnecting.set(false);
          this.toast.requestFailed(error);
        },
      });
  }
}
