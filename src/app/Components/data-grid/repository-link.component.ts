import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ICellRendererAngularComp } from 'ag-grid-angular';
import type { ICellRendererParams } from 'ag-grid-community';
import { Row } from '@CustomTypes/index';

/** Table cell that links a repository name to its page. */
@Component({
  selector: 'app-repository-link',
  imports: [RouterLink],
  template: `
    @if (id()) {
      <a [routerLink]="['/repositories', id()]" class="text-blue-700 underline">{{ name() }}</a>
    }
  `,
})
export class RepositoryLinkComponent implements ICellRendererAngularComp {
  readonly id = signal<unknown>(undefined);
  readonly name = signal('');

  agInit(params: ICellRendererParams<Row, string>): void {
    this.refresh(params);
  }

  refresh(params: ICellRendererParams<Row, string>): boolean {
    this.id.set(params.data?.['id']); // No data yet while the row is loading.
    this.name.set(params.value ?? '');
    return true;
  }
}
