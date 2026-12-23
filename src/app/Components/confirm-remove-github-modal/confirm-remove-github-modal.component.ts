import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

/** Closes with true only when the person confirms. */
@Component({
  selector: 'app-confirm-remove-github-modal',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Disconnect GitHub?</h2>
    <mat-dialog-content>
      This deletes your saved GitHub access and all your synced data from this app. Nothing on GitHub
      changes.
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="button" color="warn" [mat-dialog-close]="true">
        Disconnect and delete
      </button>
    </mat-dialog-actions>
  `,
})
export class ConfirmRemoveGithubModalComponent {}
