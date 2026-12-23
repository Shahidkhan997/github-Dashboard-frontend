import type { IDatasource, IGetRowsParams } from 'ag-grid-community';
import { Observable } from 'rxjs';
import { Page, PageRequest } from '@CustomTypes/index';

interface DataSourceOptions {
  load: (request: PageRequest) => Observable<Page>;
  search?: string;
  repositoryId?: number;
  onLoaded: (total: number) => void;
  onError: (error: unknown) => void;
}

/** Translates what AG Grid asks for (row range, sort, filters) into an API request. */
export function createDataSource(options: DataSourceOptions): IDatasource {
  return {
    getRows(params: IGetRowsParams): void {
      const limit = params.endRow - params.startRow;
      const [sort] = params.sortModel;
      const hasFilters = Object.keys(params.filterModel ?? {}).length > 0;

      options
        .load({
          page: params.startRow / limit + 1,
          limit,
          search: options.search,
          repositoryId: options.repositoryId,
          sortField: sort?.colId,
          sortOrder: sort?.sort,
          filters: hasFilters ? params.filterModel : undefined,
        })
        .subscribe({
          next: ({ data, total }) => {
            params.successCallback(data, total);
            options.onLoaded(total);
          },
          error: (error: unknown) => {
            params.failCallback();
            options.onError(error);
          },
        });
    },
  };
}
