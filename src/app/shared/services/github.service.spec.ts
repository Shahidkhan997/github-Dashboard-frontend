import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GithubService } from './github.service';

describe('GithubService', () => {
  let service: GithubService;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GithubService);
    server = TestBed.inject(HttpTestingController);
  });

  it('sends filters as JSON and leaves out empty values', () => {
    const filters = { state: { type: 'equals', filter: 'open' } };
    service.getPage('issues', { page: 2, limit: 25, search: '', filters }).subscribe();

    const { params } = server.expectOne((r) => r.url === '/api/data/issues').request;
    expect(params.keys().sort()).toEqual(['filters', 'limit', 'page']);
    expect(params.get('page')).toBe('2');
    expect(JSON.parse(params.get('filters')!)).toEqual(filters);
  });

  it('loads the list of tables only once', () => {
    service.getCollections().subscribe();
    service.getCollections().subscribe();
    expect(server.match('/api/data/collections').length).toBe(1);
  });
});
