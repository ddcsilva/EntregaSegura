import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Condominio, descreverEstrutura } from '@app/features/condominios';

@Component({
  selector: 'app-dialogo-unidades-em-massa',
  template: `
    <h2 mat-dialog-title>Gerar unidades em massa</h2>
    <mat-dialog-content>
      <p>Cria todas as unidades de um condomínio que ainda não tem nenhuma.</p>

      @if (condominios.length > 1) {
        <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
          <mat-label>Condomínio</mat-label>
          <mat-select [value]="condominioId()" (selectionChange)="condominioId.set($event.value)">
            @for (condominio of condominios; track condominio.id) {
              <mat-option [value]="condominio.id">{{ condominio.nome }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      }

      @if (escolhido(); as condominio) {
        <p>{{ descreverEstrutura(condominio) }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>Cancelar</button>
      <button matButton="filled" type="button" [mat-dialog-close]="escolhido()" [disabled]="!escolhido()">
        Gerar unidades
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    mat-dialog-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
  `,
  imports: [MatButton, MatDialogModule, MatFormFieldModule, MatSelectModule]
})
export class DialogoUnidadesEmMassa {
  protected readonly condominios = inject<Condominio[]>(MAT_DIALOG_DATA);
  protected readonly descreverEstrutura = descreverEstrutura;

  protected readonly condominioId = signal(this.condominios[0]?.id);
  protected readonly escolhido = computed(() => this.condominios.find(({ id }) => id === this.condominioId()));
}
