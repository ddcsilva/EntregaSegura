import { FieldTree } from '@angular/forms/signals';

/** Erros que vêm dos componentes, e não das nossas regras, chegam sem mensagem. */
const DATA_ILEGIVEL = 'matDatepickerParse';
const MENSAGENS: Record<string, string> = {
  [DATA_ILEGIVEL]: 'Informe uma data válida, no formato dd/mm/aaaa.'
};

export function obterMensagemDeErro(campo: FieldTree<unknown>): string {
  const erros = campo().errors();
  if (erros.length === 0) return '';

  // Uma data digitada errada também deixa o campo vazio, mas dizer que ele é obrigatório confundiria
  const erro = erros.find(({ kind }) => kind === DATA_ILEGIVEL) ?? erros.find(({ message }) => message) ?? erros[0];
  return erro.message ?? MENSAGENS[erro.kind] ?? 'O valor informado é inválido.';
}
