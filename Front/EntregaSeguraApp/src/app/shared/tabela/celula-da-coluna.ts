import { Directive, inject, input, TemplateRef } from '@angular/core';

/** Template customizado para renderizar uma célula específica da tabela (e do card no mobile). */
@Directive({ selector: 'ng-template[appCelulaDaColuna]' })
export class CelulaDaColuna<T> {
  readonly appCelulaDaColuna = input.required<string>();
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);
}
