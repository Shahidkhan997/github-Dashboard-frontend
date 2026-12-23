import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '@Services/auth.service';

/** Sends signed-out visitors to the sign-in page. */
export const authGuard: CanActivateFn = () => {
  const signInPage = inject(Router).createUrlTree(['/auth/signin']);
  return inject(AuthService)
    .isSignedIn()
    .pipe(
      map((signedIn) => signedIn || signInPage),
      catchError(() => of(signInPage))
    );
};
