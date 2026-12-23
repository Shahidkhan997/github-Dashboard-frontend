import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideToastr } from 'ngx-toastr';
import { Collection } from '@CustomTypes/index';
import { ReposComponent } from './repos.component';

const COLLECTIONS: Collection[] = [
  { name: 'repositories', label: 'Repositories', columns: [{ field: 'full_name', headerName: 'Repository', type: 'text' }] },
  { name: 'issues', label: 'Issues', columns: [{ field: 'title', headerName: 'Title', type: 'text' }] },
];
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Uses the real table, so it checks that AG Grid and the API requests fit together.
describe('ReposComponent', () => {
  let fixture: ComponentFixture<ReposComponent>;
  let server: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([]),
        provideToastr(),
      ],
    });
    server = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ReposComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    server.expectOne('/api/data/collections').flush(COLLECTIONS);
    await settle();
  });

  async function settle(ms = 50): Promise<void> {
    fixture.detectChanges();
    await pause(ms);
    fixture.detectChanges();
  }

  it('starts with repositories and shows the rows from the server', async () => {
    server
      .expectOne((r) => r.url === '/api/data/repositories' && r.params.get('page') === '1')
      .flush({ data: [{ id: 5, full_name: 'team/app' }], total: 1, page: 1, limit: 100 });
    await settle(150);
    const link = fixture.nativeElement.querySelector('app-repository-link a');
    expect(link.textContent).toBe('team/app');
    expect(link.getAttribute('href')).toBe('/repositories/5');
  });

  it('loads another table when the address asks for it', async () => {
    fixture.componentRef.setInput('collection', 'issues');
    await settle();
    expect(server.match((r) => r.url === '/api/data/issues').length).toBe(1);
  });

  it('searches on the server once typing stops', async () => {
    server.match(() => true);
    fixture.componentInstance.searchControl.setValue('lo');
    fixture.componentInstance.searchControl.setValue('login ');
    await settle(400); // The pause after typing
    await settle(); // The table asks for the new rows
    const requests = server.match((r) => r.url === '/api/data/repositories');
    expect(requests.map((r) => r.request.params.get('search'))).toEqual(['login']);
  });
});
