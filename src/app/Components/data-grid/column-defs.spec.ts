import { formatDate, toColDefs } from './column-defs';
import { RepositoryLinkComponent } from './repository-link.component';

describe('toColDefs', () => {
  it('picks the filter for each column type and links repository names', () => {
    const [name, stars, created] = toColDefs([
      { field: 'full_name', headerName: 'Repository', type: 'text' },
      { field: 'stars', headerName: 'Stars', type: 'number' },
      { field: 'created_at', headerName: 'Created', type: 'date' },
    ]);
    expect(name.filter).toBe('agTextColumnFilter');
    expect(name.cellRenderer).toBe(RepositoryLinkComponent);
    expect(stars.filter).toBe('agNumberColumnFilter');
    expect(created.filter).toBe('agDateColumnFilter');
    expect(created.valueFormatter).toBeDefined();
  });

  it('shows dates in UTC and leaves missing dates empty', () => {
    expect(formatDate('2026-05-01T23:30:00Z')).toBe('1 May 2026');
    expect(formatDate(null)).toBe('');
  });
});
