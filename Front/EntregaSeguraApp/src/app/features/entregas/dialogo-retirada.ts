import { EntregasApi } from './entregas-api';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckbox } from '@angular/material/checkbox';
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

      <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
        <mat-label>Retirado por</mat-label>
        <mat-select [value]="autorizacao()" (selectionChange)="trocar($event.value)">
          <mat-option [value]="0">{{ entrega.nomeMorador }} · Destinatário</mat-option>
          @for (a of atual.hasValue() ? atual.value().autorizacoes : []; track a.id) {
            <mat-option [value]="a.id">{{ a.nome }} · Autorizado</mat-option>
          }
        </mat-select>
      </mat-form-field>

      @if (!autorizacao()) {
        <mat-checkbox [(ngModel)]="semCodigo" (change)="documento.set(false); codigoRetirada.set('')"
          >Destinatário sem código</mat-checkbox
        >
      }
      @if (!semCodigo()) {
        <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
          <mat-label>Código de retirada</mat-label>
          <input
            matInput
            type="text"
            inputmode="numeric"
            autocomplete="off"
            maxlength="6"
            class="codigo"
            [(ngModel)]="codigoRetirada"
          />
          <mat-hint>Informe os seis números do código individual.</mat-hint>
        </mat-form-field>
      } @else {
        <mat-form-field appearance="outline" subscriptSizing="dynamic"
          ><mat-label>Motivo da retirada sem código</mat-label>
          <input matInput [(ngModel)]="motivo" maxlength="150" /><mat-hint
            >Não registre dados do documento.</mat-hint
          ></mat-form-field
        >
      }
      @if (semCodigo() || autorizacao()) {
        <mat-checkbox [(ngModel)]="documento">Conferi o documento com foto</mat-checkbox>
      }
      @if (
        atual.error() ||
        (atual.hasValue() && (atual.value().dataRetirada || atual.value().moradorId !== entrega.moradorId))
      ) {
        <p role="alert">Não foi possível validar esta entrega. Reabra a ficha atualizada.</p>
      }
      <p class="es-muted">Depois de confirmada, a retirada não pode ser desfeita.</p>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancelar</button>
      <button matButton="filled" type="button" [disabled]="!valido()" (click)="confirmar()">Confirmar retirada</button>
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
  imports: [
    MatSelectModule,
    MatCheckbox,
    FormsModule,
    MatButton,
    MatDialogModule,
    MatFormFieldModule,
    MatInput,
    PlacaDaUnidade
  ]
})
export class DialogoRetirada {
  protected readonly entrega = inject<Entrega>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<DialogoRetirada, ConfirmarRetiradaDados>);

  protected readonly atual = inject(EntregasApi).obterPorId(() => this.entrega.id);
  protected readonly autorizacao = signal(0);
  protected readonly documento = signal(false);
  protected readonly semCodigo = signal(false);
  protected readonly motivo = signal('');
  protected trocar(id: number): void {
    this.autorizacao.set(id);
    this.semCodigo.set(false);
    this.codigoRetirada.set('');
    this.documento.set(false);
  }
  protected valido(): boolean {
    if (
      !this.atual.hasValue() ||
      this.atual.value().moradorId !== this.entrega.moradorId ||
      this.atual.value().dataRetirada
    )
      return false;
    return this.semCodigo()
      ? this.documento() && !!this.motivo().trim()
      : /^[0-9]{6}$/.test(this.codigoRetirada()) && (!this.autorizacao() || this.documento());
  }
  protected readonly codigoRetirada = signal('');

  protected confirmar(): void {
    this.dialogRef.close({
      destinatarioId: this.entrega.moradorId,
      autorizacaoId: this.autorizacao() || undefined,
      motivoSemCodigo: this.semCodigo() ? this.motivo().trim() : undefined,
      documentoConferido: this.documento(),
      codigoRetirada: this.codigoRetirada().trim() || undefined
    });
  }
}
