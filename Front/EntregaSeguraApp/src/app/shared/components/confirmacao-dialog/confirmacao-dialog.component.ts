import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { InformacoesConfirmacaoDialog } from '../../models/InformacoesConfirmacaoDialog.model';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'app-confirmacao-dialog',
    templateUrl: './confirmacao-dialog.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, MatDialogActions, MatButton, MatDialogClose]
})
export class ConfirmacaoDialogComponent {
  readonly dados = inject<InformacoesConfirmacaoDialog>(MAT_DIALOG_DATA);
}
