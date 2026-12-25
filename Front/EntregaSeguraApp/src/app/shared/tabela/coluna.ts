export interface Coluna<T> {
  /** Identifica a coluna no HTML e no endereço da página. */
  id: string;
  titulo: string;
  /** Usado para ordenar e, sem `texto`, para exibir. */
  valor: (item: T) => string | number;
  /** O que aparece na tela, quando é diferente do valor. */
  texto?: (item: T) => string;
  /** Números pesquisados por inteiro: procurar 1 não deve trazer o 10. */
  pesquisaExata?: boolean;
}

export function textoDaColuna<T>(coluna: Coluna<T>, item: T): string {
  return coluna.texto ? coluna.texto(item) : String(coluna.valor(item));
}
