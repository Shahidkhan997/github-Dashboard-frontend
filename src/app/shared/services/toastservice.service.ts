import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class ToastserviceService {
  private readonly toastr = inject(ToastrService);

  successMessage(message: string): void {
    this.toastr.success(message, '', { closeButton: true });
  }

  errorMessage(message: string): void {
    this.toastr.error(message, '', { closeButton: true });
  }

  /** Shows the backend's own message when there is one. */
  requestFailed(error: HttpErrorResponse): void {
    if (error.status === 401) return; // The interceptor opens the sign-in page instead.
    this.errorMessage(error.error?.message ?? 'Could not reach the server. Please try again.');
  }
}
