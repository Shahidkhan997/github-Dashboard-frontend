import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { DashboardCardsComponent } from '@Components/dashboard-cards/dashboard-cards.component';
import { PageTitleComponent } from '@Components/page-title/page-title.component';
import { CollectionName } from '@CustomTypes/index';
import { AuthService } from '@Services/auth.service';
import { GithubService } from '@Services/github.service';
import { ToastserviceService } from '@Services/toastservice.service';

interface Card {
  name: CollectionName;
  label: string;
  count: number;
}

@Component({
  selector: 'app-home',
  imports: [
    DashboardCardsComponent,
    DatePipe,
    MatButtonModule,
    MatProgressBarModule,
    PageTitleComponent,
    RouterLink,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly github = inject(GithubService);
  private readonly toast = inject(ToastserviceService);

  readonly session = this.auth.session;
  readonly cards = signal<Card[]>([]);
  readonly syncing = signal(false);
  readonly syncErrors = signal<string[]>([]);

  ngOnInit(): void {
    this.loadCards();
  }

  sync(): void {
    this.syncing.set(true);
    this.syncErrors.set([]);
    this.github.sync().subscribe({
      next: ({ errors }) => {
        this.syncing.set(false);
        this.syncErrors.set(errors);
        this.toast.successMessage(errors.length ? 'Sync finished with some gaps' : 'Sync finished');
        this.loadCards();
        // Updates the "last synced" time.
        this.auth.refresh().subscribe({ error: (error) => this.toast.requestFailed(error) });
      },
      error: (error: HttpErrorResponse) => {
        this.syncing.set(false);
        this.toast.requestFailed(error);
      },
    });
  }

  private loadCards(): void {
    forkJoin([this.github.getCollections(), this.github.getSummary()])
      .pipe(
        map(([collections, summary]) =>
          collections.map(({ name, label }) => ({ name, label, count: summary[name] }))
        )
      )
      .subscribe({
        next: (cards) => this.cards.set(cards),
        error: (error: HttpErrorResponse) => this.toast.requestFailed(error),
      });
  }
}
