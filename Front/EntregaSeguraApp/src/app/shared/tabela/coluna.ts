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
  /** Alinha valores numéricos ou datas à direita com dígitos tabulares. */
  numerica?: boolean;
  /** Exibida como título principal do card no mobile. */
  destaqueNoCard?: boolean;
  /** Esconde no resumo do card mobile quando já incluída em outra célula composta. */
  ocultarNoCard?: boolean;
}

export function textoDaColuna<T>(coluna: Coluna<T>, item: T): string {
  return coluna.texto ? coluna.texto(item) : String(coluna.valor(item));
}
