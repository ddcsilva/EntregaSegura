import { Component, input } from '@angular/core';

/** Nome e valor para leitura. Use dentro de um `<dl class="es-dados">`. */
@Component({
  // Um elemento próprio entre o <dl> e o <dt> deixaria a lista inválida para o leitor de tela
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'div[appCampoFixo]',
  template: `
    <dt>{{ rotulo() }}</dt>
    <dd>{{ valor() || 'Não informado' }}</dd>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    dt {
      color: var(--es-text-muted);
      font-size: var(--es-texto-sm);
    }

    dd {
      margin: 2px 0 0;
      font-size: var(--es-texto-md);
      font-weight: 600;
      overflow-wrap: anywhere;
    }
  `
})
export class CampoFixo {
  readonly rotulo = input.required<string>();
  readonly valor = input.required<string>();
}
