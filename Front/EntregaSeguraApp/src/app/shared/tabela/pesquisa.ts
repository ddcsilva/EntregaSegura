import { normalizarTexto } from '@app/shared/texto';
import { Coluna, textoDaColuna } from './coluna';

/** Diz se o item tem o termo em alguma coluna, no texto exibido ou no valor guardado. */
export function corresponde<T>(item: T, colunas: readonly Coluna<T>[], pesquisa: string): boolean {
  const termo = normalizarTexto(pesquisa);
  if (!termo) return true;

  // Telefones e documentos são guardados sem pontuação, mas podem ser pesquisados com ela
  const semPontuacao = termo.replace(/[.\-/() ]/g, '') || termo;

  return colunas.some(coluna => {
    const valor = normalizarTexto(coluna.valor(item));

    return coluna.pesquisaExata
      ? valor === termo
      : valor.includes(semPontuacao) || normalizarTexto(textoDaColuna(coluna, item)).includes(termo);
  });
}

const COMPARADOR = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

/** Ordena textos sem diferenciar acentos e com os números na ordem natural: Unidade 2 antes de Unidade 10. */
export function comparar(a: string | number, b: string | number): number {
  return typeof a === 'number' && typeof b === 'number' ? a - b : COMPARADOR.compare(String(a), String(b));
}
