import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { API_BASE_URL } from '@Constants/index';
import { Session, SignInOptions } from '@CustomTypes/index';

// The session is an httpOnly cookie that this code cannot read. The browser sends it
// with every request, and the backend says who is signed in.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/auth`;

  /** undefined = not checked yet, null = signed out. */
  private readonly state = signal<Session | null | undefined>(undefined);
  readonly session = this.state.asReadonly();

  /** Asks the backend once, then answers from memory. */
  isSignedIn(): Observable<boolean> {
    const known = this.state();
    if (known !== undefined) return of(known !== null);
    return this.refresh().pipe(map((session) => session !== null));
  }

  refresh(): Observable<Session | null> {
    return this.http.get<Session>(`${this.url}/session`).pipe(
      catchError((error: HttpErrorResponse) =>
        // Only 401 means "signed out". Other errors are real problems.
        error.status === 401 ? of(null) : throwError(() => error)
      ),
      tap((session) => this.state.set(session))
    );
  }

  getOptions(): Observable<SignInOptions> {
    return this.http.get<SignInOptions>(`${this.url}/options`);
  }

  /** A full page load, because GitHub's own sign-in page opens next. */
  signInWithGithub(): void {
    window.location.assign(`${this.url}/github`);
  }

  signInToDemo(): Observable<Session | null> {
    return this.http.post<void>(`${this.url}/demo`, null).pipe(switchMap(() => this.refresh()));
  }

  signOut(): Observable<void> {
    return this.http.post<void>(`${this.url}/logout`, null).pipe(tap(() => this.clear()));
  }

  clear(): void {
    this.state.set(null);
  }
}
