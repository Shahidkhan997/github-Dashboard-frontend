import { Component, input } from '@angular/core';
import { MatDivider } from '@angular/material/divider';

@Component({
  selector: 'app-profile-row',
  imports: [MatDivider],
  templateUrl: './profile-row.component.html',
  styleUrl: './profile-row.component.css',
})
export class ProfileRowComponent {
  readonly key = input.required<string>();
  readonly value = input<string | null>();
}
