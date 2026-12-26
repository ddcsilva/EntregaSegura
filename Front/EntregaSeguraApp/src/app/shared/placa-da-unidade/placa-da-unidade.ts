import { Component, computed, input } from '@angular/core';
import { lerUnidade } from './ler-unidade';

/**
 * A unidade como na porta: placa esmaltada com o número. O bloco e o andar vão sempre junto, porque o número
 * se repete em cada andar. O leitor de tela lê a descrição completa.
 */
@Component({
  selector: 'app-placa-da-unidade',
  template: `
    <span class="cdk-visually-hidden">{{ unidade() }}</span>
    @if (partes(); as partes) {
      <span class="placa" aria-hidden="true">{{ partes.numero }}</span>
      <span class="local" aria-hidden="true">
        <span>{{ partes.bloco }}{{ emPilha() ? ',' : '' }}</span>
        <span>{{ partes.andar }}</span>
      </span>
    } @else {
      <span class="local" aria-hidden="true">{{ unidade() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-align: left;
    }

    /* Placa da porta, com dígitos de largura uniforme. */
    .placa {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      box-sizing: border-box;
      min-width: 44px;
      height: 36px;
      padding: 0 8px;
      border: 1px solid var(--es-border-strong);
      border-radius: var(--es-raio-placa);
      background: var(--es-bg-surface-subtle);
      font-variant-numeric: tabular-nums;
      color: var(--es-primary);
      font-size: 1.0625rem;
      font-weight: 700;
      line-height: 1;
    }

    .local {
      display: flex;
      flex-direction: column;
      color: var(--es-text-muted);
      font-size: var(--es-texto-xs);
      line-height: 1.35;
      white-space: nowrap;
    }

    :host(.pilha) {
      flex-direction: column;
      gap: 5px;
      flex-shrink: 0;
      width: 76px;
      text-align: center;

      .placa {
        width: 100%;
        height: 40px;
        font-size: 1.5rem;
      }

      /* Se não couber, quebra entre o bloco e o andar */
      .local {
        flex-flow: row wrap;
        justify-content: center;
        column-gap: 0.3em;
      }
    }

    :host(.grande) {
      gap: 16px;

      .placa {
        min-width: 104px;
        height: 76px;
        border-width: 1px;
        border-radius: 10px;
        font-size: 2.5rem;
      }

      .local {
        font-size: var(--es-texto-md);
      }
    }

    /* Já não há nada para esta porta */
    :host(.retirada) .placa {
      border: 1px solid var(--es-border-strong);
      background: transparent;
      box-shadow: none;
      color: var(--es-text-muted);
    }
  `,
  host: {
    '[class.pilha]': 'emPilha()',
    '[class.grande]': "formato() === 'grande'",
    '[class.retirada]': 'retirada()'
  }
})
export class PlacaDaUnidade {
  readonly unidade = input.required<string>();
  readonly formato = input<'linha' | 'pilha' | 'grande'>('linha');
  /** A encomenda já saiu da portaria: a placa fica só no contorno. */
  readonly retirada = input(false);

  protected readonly partes = computed(() => lerUnidade(this.unidade()));
  protected readonly emPilha = computed(() => this.formato() === 'pilha');
}
