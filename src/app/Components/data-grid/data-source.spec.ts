import type { IGetRowsParams } from 'ag-grid-community';
import { of, throwError } from 'rxjs';
import { Page } from '@CustomTypes/index';
import { createDataSource } from './data-source';

const gridAsks = (values: Partial<IGetRowsParams>): IGetRowsParams => ({
  startRow: 0,
  endRow: 100,
  sortModel: [],
  filterModel: {},
  successCallback: jasmine.createSpy('success'),
  failCallback: jasmine.createSpy('fail'),
  context: undefined,
  ...values,
});

describe('createDataSource', () => {
  const page: Page = { data: [{ id: 1 }], total: 301, page: 3, limit: 100 };

  it('turns a row range, sort and filters into an API request', () => {
    const load = jasmine.createSpy('load').and.returnValue(of(page));
    const onLoaded = jasmine.createSpy('onLoaded');
    const filterModel = { title: { type: 'contains', filter: 'fix' } };
    const params = gridAsks({
      startRow: 200,
      endRow: 300,
      sortModel: [{ colId: 'title', sort: 'desc' }],
      filterModel,
    });

    createDataSource({ load, search: 'login', repositoryId: 7, onLoaded, onError: fail }).getRows(params);

    expect(load).toHaveBeenCalledOnceWith({
      page: 3,
      limit: 100,
      search: 'login',
      repositoryId: 7,
      sortField: 'title',
      sortOrder: 'desc',
      filters: filterModel,
    });
    expect(params.successCallback).toHaveBeenCalledOnceWith(page.data, 301);
    expect(onLoaded).toHaveBeenCalledOnceWith(301);
  });

  it('tells the table and the page when loading fails', () => {
    const onError = jasmine.createSpy('onError');
    const params = gridAsks({});
    const load = () => throwError(() => 'problem');

    createDataSource({ load, onLoaded: fail, onError }).getRows(params);

    expect(params.failCallback).toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnceWith('problem');
  });
});
