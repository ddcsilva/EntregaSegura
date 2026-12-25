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
    .lista {
      display: flex;
      flex-direction: column;
      padding: 12px 16px;
      gap: 14px;
    }

    .linha {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) 90px;
      align-items: center;
      gap: 16px;
      padding: 8px 0;
      border-bottom: 1px solid var(--es-border);

      &:last-child {
        border-bottom: none;
      }
    }

    .celula-principal {
      height: 16px;
      width: 72%;
    }

    .celula-media {
      height: 14px;
      width: 65%;
    }

    .celula-curta {
      height: 22px;
      border-radius: 999px;
    }
  `
})
export class EsqueletoLista {
  readonly linhas = input(5);

  protected readonly linhasArray = computed(() => Array.from({ length: this.linhas() }, (_, indice) => indice));
}
