import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';

@Component({
  selector: 'app-dialogo-retirada',
  template: `
    <div class="cabecalho">
      <span class="icone" aria-hidden="true">
        <mat-icon>task_alt</mat-icon>
      </span>
      <h2 mat-dialog-title>Confirmar retirada</h2>
    </div>

    <mat-dialog-content>
      <div class="resumo">
        <strong>{{ entrega.descricao }}</strong>
        <span>{{ entrega.nomeMorador }} · {{ entrega.descricaoUnidade }}</span>
        <small>{{ entrega.nomeTransportadora }}</small>
      </div>

      <div class="campos-dialogo">
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Retirado por</mat-label>
          <input matInput type="text" maxlength="100" [(ngModel)]="retiradoPor" />
          <mat-hint>Altere caso um familiar ou terceiro esteja retirando.</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Código de retirada (opcional)</mat-label>
          <input
            matInput
            type="text"
            inputmode="numeric"
            maxlength="6"
            placeholder="000000"
            class="es-tabular"
            [(ngModel)]="codigoRetirada"
          />
          <mat-hint>Conferência opcional com o PIN de 6 dígitos enviado ao morador.</mat-hint>
        </mat-form-field>
      </div>

      <p class="aviso">Ao confirmar, o status será alterado para "Retirada" e não poderá ser revertido.</p>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button matButton="outlined" type="button" mat-dialog-close>Cancelar</button>
      <button matButton="filled" type="button" (click)="confirmar()">Confirmar</button>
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
      border-radius: 50%;
      background: var(--es-success-soft);
      color: var(--es-success);
    }

    .resumo {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-bottom: 16px;
      padding: 12px 14px;
      border-radius: var(--es-radius-md);
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border);
      font-size: 0.875rem;

      small {
        color: var(--es-text-muted);
      }
    }

    .campos-dialogo {
      display: flex;
      flex-direction: column;
      gap: 12px;

      mat-form-field {
        width: 100%;
      }
    }

    .aviso {
      margin-top: 12px;
      color: var(--es-text-muted);
      font-size: 0.8125rem;
      line-height: 1.45;
    }

    mat-dialog-actions {
      gap: 8px;
      padding: 12px 24px 20px;
    }
  `,
  imports: [FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatIcon, MatInput]
})
export class DialogoRetirada {
  protected readonly entrega = inject<Entrega>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<DialogoRetirada, ConfirmarRetiradaDados>);

  protected readonly retiradoPor = signal(this.entrega.nomeMorador);
  protected readonly codigoRetirada = signal('');

  protected confirmar(): void {
    const codigo = this.codigoRetirada().trim();
    const quem = this.retiradoPor().trim();
    this.dialogRef.close({
      retiradoPor: quem || undefined,
      codigoRetirada: codigo || undefined
    });
  }
}
