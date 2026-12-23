import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DataGridComponent } from '@Components/data-grid/data-grid.component';
import { PageTitleComponent } from '@Components/page-title/page-title.component';
import { Collection, CollectionName, Repository } from '@CustomTypes/index';
import { GithubService } from '@Services/github.service';
import { ToastserviceService } from '@Services/toastservice.service';

const TABS: CollectionName[] = ['commits', 'pullrequests', 'issues'];

@Component({
  selector: 'app-repo-detail',
  imports: [DataGridComponent, MatTabsModule, PageTitleComponent, RouterLink],
  templateUrl: './repo-detail.component.html',
})
export class RepoDetailComponent implements OnInit {
  private readonly github = inject(GithubService);
  private readonly toast = inject(ToastserviceService);

  /** Filled by the router from the address. */
  readonly repoId = input.required({ transform: numberAttribute });

  readonly repository = signal<Repository | null>(null);
  readonly tabs = signal<Collection[]>([]);
  readonly notFound = signal(false);

  ngOnInit(): void {
    forkJoin([this.github.getRepository(this.repoId()), this.github.getCollections()]).subscribe({
      next: ([repository, collections]) => {
        this.repository.set(repository);
        this.tabs.set(collections.filter((c) => TABS.includes(c.name)));
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 404) this.notFound.set(true);
        else this.toast.requestFailed(error);
      },
    });
  }
}
