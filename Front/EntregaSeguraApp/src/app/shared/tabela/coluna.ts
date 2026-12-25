export interface Coluna<T> {
  /** Identifica a coluna no HTML e no endereço da página. */
  id: string;
  titulo: string;
  /** Usado para pesquisar, ordenar e, sem `texto`, para exibir. */
  valor: (item: T) => string | number;
  /** O que aparece na tela, quando é diferente do valor. */
  texto?: (item: T) => string;
  /** Números pesquisados por inteiro: procurar 1 não deve trazer o 10. */
  pesquisaExata?: boolean;
  /** Valores que ficam ilegíveis em duas linhas, como telefones. */
  semQuebra?: boolean;
  /**
   * Lugar no cartão que substitui a linha em telas pequenas: `inicio` fica à esquerda, `titulo` no alto, `texto`
   * aparece sem o nome da coluna e `oculto` não aparece. Sem isso, a coluna aparece com o nome e o valor.
   */
  noCartao?: 'inicio' | 'titulo' | 'texto' | 'oculto';
}

export function textoDaColuna<T>(coluna: Coluna<T>, item: T): string {
  return coluna.texto ? coluna.texto(item) : String(coluna.valor(item));
}
