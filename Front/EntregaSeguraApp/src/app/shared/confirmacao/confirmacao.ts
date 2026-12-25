import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DadosDaConfirmacao } from './dados-da-confirmacao';

@Component({
  selector: 'app-confirmacao',
  template: `
    <h2 mat-dialog-title>{{ dados.titulo }}</h2>
    <mat-dialog-content>
      <p>
        <strong>{{ dados.mensagem }}</strong>
      </p>
      @if (dados.informacaoAdicional) {
        <p>{{ dados.informacaoAdicional }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" class="cancelar" mat-dialog-close>Cancelar</button>
      <button matButton type="button" class="confirmar" [class.botao-perigo]="dados.perigosa" [mat-dialog-close]="true">
        Confirmar
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    p + p {
      margin-top: 1em;
    }
  `,
  imports: [MatButton, MatDialogModule]
})
export class Confirmacao {
  protected readonly dados = inject<DadosDaConfirmacao>(MAT_DIALOG_DATA);
}
