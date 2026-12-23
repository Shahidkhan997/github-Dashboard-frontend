import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '@Constants/index';
import { AuthService } from '@Services/auth.service';

/** If the session ends while someone is working, take them to the sign-in page. */
export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
  // The session check expects a 401 when signed out, and handles it itself.
  if (req.url.startsWith(`${API_BASE_URL}/auth/`)) return next(req);

  const auth = inject(AuthService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.clear();
        router.navigate(['/auth/signin'], { queryParams: { error: 'expired' } });
      }
      return throwError(() => error);
    })
  );
};
