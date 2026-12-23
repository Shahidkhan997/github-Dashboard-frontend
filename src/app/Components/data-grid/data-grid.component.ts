import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import {
  DateFilterModule,
  InfiniteRowModelModule,
  ModuleRegistry,
  NumberFilterModule,
  PaginationModule,
  TextFilterModule,
  themeBalham,
} from 'ag-grid-community';
import type { ColDef } from 'ag-grid-community';
import { Collection } from '@CustomTypes/index';
import { GithubService } from '@Services/github.service';
import { ToastserviceService } from '@Services/toastservice.service';
import { toColDefs } from './column-defs';
import { createDataSource } from './data-source';

// Only the AG Grid parts in use, which keeps the download smaller.
ModuleRegistry.registerModules([
  DateFilterModule,
  InfiniteRowModelModule,
  NumberFilterModule,
  PaginationModule,
  TextFilterModule,
]);

/**
 * Table for any collection. AG Grid's "infinite" row model asks for one block of rows
 * at a time, so sorting, filtering and paging all happen in the database.
 */
@Component({
  selector: 'app-data-grid',
  imports: [AgGridAngular],
  template: `
    @if (failed()) {
      <p class="mb-2 text-red-800" role="alert">Some rows could not be loaded.</p>
    } @else if (total() === 0) {
      <p class="mb-2 text-gray-600" role="status">No matching rows.</p>
    }
    <ag-grid-angular
      class="block w-full h-[560px]"
      [theme]="theme"
      [columnDefs]="columnDefs()"
      [defaultColDef]="defaultColDef"
      rowModelType="infinite"
      [datasource]="dataSource()"
      [cacheBlockSize]="100"
      [maxBlocksInCache]="10"
      [pagination]="true"
      [paginationPageSize]="25"
      [paginationPageSizeSelector]="[25, 50, 100]"
    />
  `,
})
export class DataGridComponent {
  private readonly github = inject(GithubService);
  private readonly toast = inject(ToastserviceService);

  readonly collection = input.required<Collection>();
  readonly search = input('');
  readonly repositoryId = input<number>();

  readonly theme = themeBalham;
  readonly defaultColDef: ColDef = { floatingFilter: true, resizable: true };
  readonly total = signal<number | null>(null);
  readonly failed = signal(false);

  readonly columnDefs = computed(() => toColDefs(this.collection().columns));

  // A new search needs a new data source, which also returns the table to page one.
  readonly dataSource = computed(() => {
    const { name } = this.collection();
    return createDataSource({
      load: (request) => this.github.getPage(name, request),
      search: this.search(),
      repositoryId: this.repositoryId(),
      onLoaded: (total) => {
        this.failed.set(false);
        this.total.set(total);
      },
      onError: (error) => {
        this.failed.set(true);
        this.toast.requestFailed(error as HttpErrorResponse);
      },
    });
  });
}
