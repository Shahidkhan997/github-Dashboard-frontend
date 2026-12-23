import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '@Services/auth.service';
import { sessionInterceptor } from './api.interceptor';

describe('sessionInterceptor', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([sessionInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  function failWith(url: string, status: number): number | undefined {
    let received: number | undefined;
    http.get(url).subscribe({ error: (error) => (received = error.status) });
    server.expectOne(url).flush(null, { status, statusText: 'Error' });
    return received;
  }

  it('opens the sign-in page and forgets the session on a 401', () => {
    expect(failWith('/api/data/summary', 401)).toBe(401);
    expect(TestBed.inject(AuthService).session()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/auth/signin'], { queryParams: { error: 'expired' } });
  });

  it('leaves other errors and the session check alone', () => {
    expect(failWith('/api/data/summary', 500)).toBe(500);
    expect(failWith('/api/auth/session', 401)).toBe(401);
    expect(navigate).not.toHaveBeenCalled();
  });
});
