import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '@Services/auth.service';

/** Sends people who are already signed in to the dashboard. */
export const guestGuard: CanActivateFn = () => {
  const dashboard = inject(Router).createUrlTree(['/dashboard']);
  return inject(AuthService)
    .isSignedIn()
    .pipe(
      map((signedIn) => (signedIn ? dashboard : true)),
      // If the backend is down, still show the sign-in page, which explains the problem.
      catchError(() => of(true))
    );
};
