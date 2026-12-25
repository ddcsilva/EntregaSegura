import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { DadosDaConfirmacao } from './dados-da-confirmacao';

@Component({
  selector: 'app-confirmacao',
  template: `
    <div class="cabecalho">
      <span class="icone" [class.icone--perigo]="dados.perigosa" aria-hidden="true">
        <mat-icon>{{ dados.perigosa ? 'warning_amber' : 'help_outline' }}</mat-icon>
      </span>
      <h2 mat-dialog-title>{{ dados.titulo }}</h2>
    </div>
    <mat-dialog-content>
      <p class="mensagem">{{ dados.mensagem }}</p>
      @if (dados.informacaoAdicional) {
        <p class="adicional">{{ dados.informacaoAdicional }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton="outlined" type="button" class="cancelar" mat-dialog-close>Cancelar</button>
      <button
        matButton="filled"
        type="button"
        class="confirmar"
        [class.botao-perigo]="dados.perigosa"
        [mat-dialog-close]="true"
      >
        Confirmar
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .cabecalho {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 24px 0;
    }

    h2[mat-dialog-title] {
      margin: 0;
      padding: 0;
      font-size: 1.125rem;
      font-weight: 600;

      &::before {
        display: none;
      }
    }

    .icone {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--es-primary-soft);
      color: var(--es-primary);
    }

    .icone--perigo {
      background: var(--es-danger-soft);
      color: var(--es-danger);
    }

    .mensagem {
      color: var(--es-text);
      font-weight: 500;
      line-height: 1.5;
    }

    .adicional {
      margin-top: 8px;
      color: var(--es-text-muted);
      font-size: 0.875rem;
      line-height: 1.5;
    }

    mat-dialog-actions {
      gap: 8px;
      padding: 12px 24px 20px;
    }
  `,
  imports: [MatButton, MatDialogModule, MatIcon]
})
export class Confirmacao {
  protected readonly dados = inject<DadosDaConfirmacao>(MAT_DIALOG_DATA);
}
