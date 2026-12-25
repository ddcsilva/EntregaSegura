import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Condominio } from '@app/features/condominios';

export interface ResultadoUnidadesEmMassa {
  condominio: Condominio;
  blocos: number;
  andares: number;
  unidadesPorAndar: number;
}

@Component({
  selector: 'app-dialogo-unidades-em-massa',
  template: `
    <h2 mat-dialog-title>Gerar unidades em massa</h2>
    <mat-dialog-content>
      <p class="descricao">
        Use esta opção para criar todas as unidades de um condomínio que ainda não possui unidades cadastradas.
      </p>

      <div class="campos-massa">
        @if (condominios.length > 1) {
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Condomínio</mat-label>
            <mat-select [value]="condominioId()" (selectionChange)="selecionar($event.value)">
              @for (cond of condominios; track cond.id) {
                <mat-option [value]="cond.id">{{ cond.nome }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }

        @if (selecionado(); as cond) {
          <div class="resumo">
            <mat-icon aria-hidden="true">apartment</mat-icon>
            <div>
              <strong>{{ cond.nome }}</strong>
              <p class="es-tabular">
                Serão criadas <strong>{{ total() }}</strong> unidades ({{ cond.quantidadeBlocos }} bloco(s) ×
                {{ cond.quantidadeAndares }} andar(es) × {{ cond.quantidadeUnidades }} unidade(s)).
              </p>
            </div>
          </div>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton="outlined" type="button" mat-dialog-close>Cancelar</button>
      <button matButton="filled" type="button" [disabled]="!selecionado()" (click)="confirmar()">
        Gerar {{ total() }} unidades
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .descricao {
      color: var(--es-text-muted);
      font-size: 0.875rem;
      margin-bottom: 16px;
    }

    .campos-massa {
      display: flex;
      flex-direction: column;
      gap: 12px;

      mat-form-field {
        width: 100%;
      }
    }

    .resumo {
      display: flex;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--es-radius-md);
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border);
      font-size: 0.875rem;

      .mat-icon {
        color: var(--es-primary);
      }

      p {
        margin-top: 2px;
        color: var(--es-text-muted);
      }
    }

    mat-dialog-actions {
      gap: 8px;
      padding: 12px 24px 20px;
    }
  `,
  imports: [MatButton, MatDialogModule, MatFormFieldModule, MatIcon, MatSelectModule]
})
export class DialogoUnidadesEmMassa {
  protected readonly condominios = inject<Condominio[]>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<DialogoUnidadesEmMassa, Condominio>);

  protected readonly condominioId = signal<number | null>(this.condominios[0]?.id ?? null);
  protected readonly selecionado = computed(
    () => this.condominios.find(cond => cond.id === this.condominioId()) ?? null
  );
  protected readonly total = computed(() => {
    const cond = this.selecionado();
    return cond ? cond.quantidadeBlocos * cond.quantidadeAndares * cond.quantidadeUnidades : 0;
  });

  protected selecionar(id: number): void {
    this.condominioId.set(id);
  }

  protected confirmar(): void {
    const cond = this.selecionado();
    if (cond) this.dialogRef.close(cond);
  }
}
