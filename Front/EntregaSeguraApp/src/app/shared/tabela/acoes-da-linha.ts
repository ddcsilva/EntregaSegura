import { Directive, inject, input, TemplateRef } from '@angular/core';
import { Coluna } from './coluna';

/** Marca o conteúdo da última coluna. Recebe as colunas só para que o item tenha o tipo certo no HTML. */
@Directive({ selector: 'ng-template[appAcoesDaLinha]' })
export class AcoesDaLinha<T> {
  readonly colunas = input.required<readonly Coluna<T>[]>({ alias: 'appAcoesDaLinha' });
  readonly template = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  static ngTemplateContextGuard<T>(_: AcoesDaLinha<T>, contexto: unknown): contexto is { $implicit: T } {
    return contexto !== null;
  }
}
