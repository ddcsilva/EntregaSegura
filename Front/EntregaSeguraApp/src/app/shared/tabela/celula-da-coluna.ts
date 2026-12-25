import { Directive, inject, input, TemplateRef } from '@angular/core';

/** Desenha uma coluna da tabela no lugar do texto simples. `cartao` diz se a linha virou um cartão, em telas pequenas. */
@Directive({ selector: 'ng-template[appCelulaDaColuna]' })
export class CelulaDaColuna<T> {
  readonly appCelulaDaColuna = input.required<string>();
  readonly template = inject<TemplateRef<{ $implicit: T; cartao: boolean }>>(TemplateRef);
}
