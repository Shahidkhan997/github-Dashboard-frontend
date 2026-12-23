import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-dashboard-cards',
  imports: [DecimalPipe],
  templateUrl: './dashboard-cards.component.html',
})
export class DashboardCardsComponent {
  readonly title = input.required<string>();
  readonly value = input.required<number>();
}
