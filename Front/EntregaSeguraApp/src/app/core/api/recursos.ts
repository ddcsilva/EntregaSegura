import { effect, inject, Resource } from '@angular/core';
import { Avisos } from '@app/core/avisos/avisos';

/** Itens já carregados. Ler `value()` direto lança um erro quando a consulta falha. */
export function itensDe<T>(recurso: Resource<T[] | undefined>): T[] {
  return recurso.hasValue() ? recurso.value() : [];
}

/** Avisa quando uma consulta falha. Para as que não têm espaço próprio na tela, como as opções de um campo. */
export function avisarFalhas(...recursos: Resource<unknown>[]): void {
  const avisos = inject(Avisos);

  for (const recurso of recursos) {
    effect(() => {
      const erro = recurso.error();
      if (erro) avisos.erro(erro);
    });
  }
}
