import { Component, computed, input } from '@angular/core';
import { lerUnidade } from './ler-unidade';

/** Nas listas o endereço é texto. A descrição original preserva as pausas para leitores de tela. */
@Component({
  selector: 'app-endereco-da-unidade',
  template: `
    @if (partes(); as partes) {
      <span class="cdk-visually-hidden">{{ unidade() }}</span>
      <span aria-hidden="true">Unidade {{ partes.numero }}</span>
      <span class="local" aria-hidden="true">{{ partes.bloco }} · {{ partes.andar }}</span>
    } @else {
      {{ unidade() }}
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 3px;
      color: var(--es-text);
      font-size: var(--es-texto-md);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    :host(:not(.em-linha)) {
      white-space: nowrap;
    }

    .local {
      color: var(--es-text-muted);
      font-size: var(--es-texto-xs);
      font-weight: 500;
    }

    :host(.em-linha) {
      flex-flow: row wrap;
      align-items: baseline;
      column-gap: 6px;

      .local {
        font-size: var(--es-texto-sm);
      }
    }
  `,
  host: { '[class.em-linha]': 'emLinha()' }
})
export class EnderecoDaUnidade {
  readonly unidade = input.required<string>();
  readonly emLinha = input(false);
  protected readonly partes = computed(() => lerUnidade(this.unidade()));
}
