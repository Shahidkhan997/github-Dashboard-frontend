import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authGuard } from './auth.guard';
import { guestGuard } from './guest.guard';

@Component({ template: 'page' })
class PageComponent {}

const SESSION = { user: { login: 'someone' }, isDemo: false, connectedAt: '', lastSyncAt: null };

describe('route guards', () => {
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'dashboard', component: PageComponent, canActivate: [authGuard] },
          { path: 'auth/signin', component: PageComponent, canActivate: [guestGuard] },
        ]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  async function open(url: string, answer: (http: HttpTestingController) => void): Promise<string> {
    const navigation = RouterTestingHarness.create(url);
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve));
    answer(http);
    await navigation;
    return router.url;
  }

  const signedOut = (c: HttpTestingController) =>
    c.expectOne('/api/auth/session').flush(null, { status: 401, statusText: 'Unauthorized' });
  const signedIn = (c: HttpTestingController) => c.expectOne('/api/auth/session').flush(SESSION);
  const serverDown = (c: HttpTestingController) =>
    c.expectOne('/api/auth/session').flush(null, { status: 500, statusText: 'Error' });

  it('sends signed-out visitors to the sign-in page', async () => {
    expect(await open('/dashboard', signedOut)).toBe('/auth/signin');
  });

  it('lets signed-in people open the dashboard', async () => {
    expect(await open('/dashboard', signedIn)).toBe('/dashboard');
  });

  it('sends signed-in people from the sign-in page to the dashboard', async () => {
    expect(await open('/auth/signin', signedIn)).toBe('/dashboard');
  });

  it('still shows the sign-in page when the server has a problem', async () => {
    expect(await open('/auth/signin', serverDown)).toBe('/auth/signin');
  });
});
