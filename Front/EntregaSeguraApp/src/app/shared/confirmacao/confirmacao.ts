import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DadosDaConfirmacao } from './dados-da-confirmacao';

@Component({
  selector: 'app-confirmacao',
  template: `
    <h2 mat-dialog-title>{{ dados.titulo }}</h2>
    <mat-dialog-content>{{ dados.mensagem }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" class="cancelar" mat-dialog-close>Cancelar</button>
      <button
        matButton="filled"
        type="button"
        class="confirmar"
        [class.botao-perigo]="dados.perigosa"
        [mat-dialog-close]="true"
      >
        {{ dados.acao }}
      </button>
    </mat-dialog-actions>
  `,
  imports: [MatButton, MatDialogModule]
})
export class Confirmacao {
  protected readonly dados = inject<DadosDaConfirmacao>(MAT_DIALOG_DATA);
}
