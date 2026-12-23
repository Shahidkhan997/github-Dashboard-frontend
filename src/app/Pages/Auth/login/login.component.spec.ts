import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '@Services/auth.service';
import { ToastserviceService } from '@Services/toastservice.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let auth: jasmine.SpyObj<AuthService>;
  let toast: jasmine.SpyObj<ToastserviceService>;

  beforeEach(() => {
    auth = jasmine.createSpyObj('AuthService', ['getOptions', 'signInToDemo', 'signInWithGithub']);
    toast = jasmine.createSpyObj('ToastserviceService', ['requestFailed']);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: ToastserviceService, useValue: toast },
      ],
    });
  });

  function create(options: { github: boolean; demo: boolean }, error?: string): ComponentFixture<LoginComponent> {
    auth.getOptions.and.returnValue(of(options));
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.componentRef.setInput('error', error);
    fixture.detectChanges();
    return fixture;
  }
  const buttons = (fixture: ComponentFixture<LoginComponent>) =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];

  it('shows only the sign-in methods the server offers', () => {
    expect(buttons(create({ github: true, demo: false })).map((b) => b.textContent?.trim())).toEqual([
      'Sign in with GitHub',
    ]);
  });

  it('explains a failed sign-in, including reasons it does not know', () => {
    expect(create({ github: true, demo: true }, 'cancelled').nativeElement.textContent).toContain('was cancelled');
    expect(create({ github: true, demo: true }, 'other').nativeElement.textContent).toContain('failed');
  });

  it('opens the dashboard after signing in to the demo', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    auth.signInToDemo.and.returnValue(of(null));
    buttons(create({ github: false, demo: true }))[0].click();
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('lets people try again when the demo cannot start', () => {
    auth.signInToDemo.and.returnValue(throwError(() => ({ status: 500 })));
    const fixture = create({ github: false, demo: true });
    buttons(fixture)[0].click();
    fixture.detectChanges();
    expect(toast.requestFailed).toHaveBeenCalled();
    expect(buttons(fixture)[0].disabled).toBeFalse();
  });
});
