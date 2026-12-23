import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, of } from 'rxjs';
import { DataGridComponent } from '@Components/data-grid/data-grid.component';
import { PageTitleComponent } from '@Components/page-title/page-title.component';
import { Collection } from '@CustomTypes/index';
import { GithubService } from '@Services/github.service';
import { ToastserviceService } from '@Services/toastservice.service';

@Component({
  selector: 'app-repos',
  imports: [
    DataGridComponent,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    PageTitleComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './repos.component.html',
})
export class ReposComponent {
  private readonly router = inject(Router);
  private readonly toast = inject(ToastserviceService);

  /** Filled by the router from ?collection= so a table can be linked to. */
  readonly collection = input<string>();

  readonly collections = toSignal(
    inject(GithubService)
      .getCollections()
      .pipe(
        catchError((error) => {
          this.toast.requestFailed(error);
          return of<Collection[]>([]);
        })
      ),
    { initialValue: [] }
  );

  readonly selected = computed(() => {
    const all = this.collections();
    return all.find((c) => c.name === this.collection()) ?? all.find((c) => c.name === 'repositories');
  });

  readonly searchControl = new FormControl('', { nonNullable: true });
  /** Waits for a pause in typing, so there is not one request per letter. */
  readonly search = toSignal(
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      map((value) => value.trim()),
      distinctUntilChanged()
    ),
    { initialValue: '' }
  );

  select(collection: string): void {
    this.router.navigate([], { queryParams: { collection } });
  }
}
