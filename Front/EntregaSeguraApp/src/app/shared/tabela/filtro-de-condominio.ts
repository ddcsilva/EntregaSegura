import { Component, input, model } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

/** Restringe uma lista a um condomínio. Nulo mostra todos. */
@Component({
  selector: 'app-filtro-de-condominio',
  template: `
    <mat-form-field class="campo-compacto" appearance="outline" subscriptSizing="dynamic">
      <mat-select
        aria-label="Condomínio"
        placeholder="Todos os condomínios"
        canSelectNullableOptions
        [value]="escolhido()"
        (selectionChange)="escolhido.set($event.value)"
      >
        <mat-option [value]="null">Todos os condomínios</mat-option>
        @for (condominio of condominios(); track condominio.id) {
          <mat-option [value]="condominio.id">{{ condominio.nome }}</mat-option>
        }
      </mat-select>
    </mat-form-field>
  `,
  styles: `
    :host {
      width: min(100%, 240px);
    }

    mat-form-field {
      width: 100%;
    }

    @media (max-width: 720px) {
      :host {
        width: 100%;
      }
    }
  `,
  imports: [MatFormFieldModule, MatSelectModule]
})
export class FiltroDeCondominio {
  readonly condominios = input.required<readonly { id: number; nome: string }[]>();
  readonly escolhido = model.required<number | null>();
}
