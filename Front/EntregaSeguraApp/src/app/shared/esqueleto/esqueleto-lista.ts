import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-esqueleto-lista',
  template: `
    <div class="lista" role="status" aria-busy="true">
      <span class="cdk-visually-hidden">Carregando…</span>
      @for (linha of linhasArray(); track linha) {
        <div class="linha" aria-hidden="true">
          <span class="es-skeleton celula-principal"></span>
          <span class="es-skeleton celula-media"></span>
          <span class="es-skeleton celula-curta"></span>
        </div>
      }
    </div>
  `,
  styles: `
    .linha {
      display: grid;
      grid-template-columns: 44px minmax(0, 2fr) minmax(0, 1fr);
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
    }

    .linha + .linha {
      border-top: 1px solid var(--es-border);
    }

    .celula-principal {
      height: 36px;
    }

    .celula-media {
      width: 60%;
      height: 14px;
    }

    .celula-curta {
      width: 50%;
      height: 14px;
    }
  `
})
export class EsqueletoLista {
  readonly linhas = input(5);

  protected readonly linhasArray = computed(() => Array.from({ length: this.linhas() }, (_, indice) => indice));
}
