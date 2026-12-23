import type { ColDef } from 'ag-grid-community';
import { ColumnDefinition, ColumnType, Row } from '@CustomTypes/index';
import { RepositoryLinkComponent } from './repository-link.component';

// Only filter types that the backend understands (lib/buildQuery.js).
const FILTERS: Record<ColumnType, Pick<ColDef, 'filter' | 'filterParams'>> = {
  text: {
    filter: 'agTextColumnFilter',
    filterParams: { filterOptions: ['contains', 'startsWith', 'equals'], maxNumConditions: 1 },
  },
  number: {
    filter: 'agNumberColumnFilter',
    filterParams: {
      filterOptions: ['equals', 'greaterThan', 'lessThan', 'inRange'],
      maxNumConditions: 1,
    },
  },
  date: {
    filter: 'agDateColumnFilter',
    filterParams: {
      filterOptions: ['equals', 'greaterThan', 'lessThan', 'inRange'],
      maxNumConditions: 1,
    },
  },
};

// UTC, to match how the backend filters by day.
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(value: unknown): string {
  return value ? dateFormat.format(new Date(String(value))) : '';
}

export function toColDefs(columns: ColumnDefinition[]): ColDef<Row>[] {
  return columns.map(({ field, headerName, type }) => ({
    field,
    headerName,
    ...FILTERS[type],
    minWidth: type === 'text' ? 160 : 120,
    flex: type === 'text' ? 2 : 1,
    ...(type === 'date' && { valueFormatter: (params) => formatDate(params.value) }),
    // Seven characters, as GitHub shows them. Filters still use the full value.
    ...(field === 'sha' && { valueFormatter: (params) => String(params.value ?? '').slice(0, 7) }),
    ...(field === 'full_name' && { cellRenderer: RepositoryLinkComponent }),
  }));
}
