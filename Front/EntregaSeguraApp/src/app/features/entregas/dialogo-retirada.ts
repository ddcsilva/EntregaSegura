import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';

@Component({
  selector: 'app-dialogo-retirada',
  template: `
    <h2 mat-dialog-title>Confirmar retirada</h2>

    <mat-dialog-content>
      <div class="entrega">
        <app-placa-da-unidade formato="pilha" [unidade]="entrega.descricaoUnidade" />
        <div class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ entrega.descricao }}</span>
          <span class="es-celula-dupla__secundaria">Para {{ entrega.nomeMorador }}</span>
          <span class="es-celula-dupla__secundaria">{{ entrega.nomeTransportadora }}</span>
        </div>
      </div>

      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Retirado por</mat-label>
        <input matInput type="text" maxlength="100" [(ngModel)]="retiradoPor" />
        <mat-hint>Troque o nome se outra pessoa estiver retirando.</mat-hint>
      </mat-form-field>

      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Código de retirada (opcional)</mat-label>
        <input
          matInput
          type="text"
          inputmode="numeric"
          autocomplete="off"
          maxlength="6"
          class="codigo"
          [(ngModel)]="codigoRetirada"
        />
        <mat-hint>Os 6 números que o morador recebeu. Se não conferirem, a retirada não é registrada.</mat-hint>
      </mat-form-field>

      <p class="es-muted">Depois de confirmada, a retirada não pode ser desfeita.</p>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancelar</button>
      <button matButton="filled" type="button" (click)="confirmar()">Confirmar retirada</button>
    </mat-dialog-actions>
  `,
  styles: `
    mat-dialog-content.mat-mdc-dialog-content {
      padding-top: 8px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .entrega {
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .codigo {
      font-size: var(--es-texto-xl);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.2em;
    }

    p {
      font-size: var(--es-texto-sm);
    }
  `,
  imports: [FormsModule, MatButton, MatDialogModule, MatFormFieldModule, MatInput, PlacaDaUnidade]
})
export class DialogoRetirada {
  protected readonly entrega = inject<Entrega>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<DialogoRetirada, ConfirmarRetiradaDados>);

  protected readonly retiradoPor = signal(this.entrega.nomeMorador);
  protected readonly codigoRetirada = signal('');

  protected confirmar(): void {
    this.dialogRef.close({
      retiradoPor: this.retiradoPor().trim() || undefined,
      codigoRetirada: this.codigoRetirada().trim() || undefined
    });
  }
}
