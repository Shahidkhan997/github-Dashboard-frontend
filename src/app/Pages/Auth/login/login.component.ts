import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SignInOptions } from '@CustomTypes/index';
import { AuthService } from '@Services/auth.service';
import { ToastserviceService } from '@Services/toastservice.service';

const MESSAGES: Record<string, string> = {
  expired: 'Your sign-in expired. Please try again.',
  cancelled: 'GitHub sign-in was cancelled.',
  not_configured: 'GitHub sign-in is not set up on this server.',
};

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastserviceService);

  /** Filled by the router from ?error= in the address. */
  readonly error = input<string>();
  readonly message = computed(() => {
    const error = this.error();
    return error ? (MESSAGES[error] ?? 'GitHub sign-in failed. Please try again.') : '';
  });

  readonly options = signal<SignInOptions | null>(null);
  readonly unavailable = signal(false);
  readonly loading = signal(false);

  ngOnInit(): void {
    this.auth.getOptions().subscribe({
      next: (options) => this.options.set(options),
      error: () => this.unavailable.set(true),
    });
  }

  signInWithGithub(): void {
    this.loading.set(true);
    this.auth.signInWithGithub();
  }

  signInToDemo(): void {
    this.loading.set(true);
    this.auth.signInToDemo().subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.toast.requestFailed(error);
      },
    });
  }
}
