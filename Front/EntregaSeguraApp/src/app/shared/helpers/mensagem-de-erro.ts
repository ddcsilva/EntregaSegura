import { AbstractControl } from '@angular/forms';

/** Na ordem de prioridade: só a primeira mensagem aplicável é exibida. */
const MENSAGENS: Record<string, (detalhes: any) => string> = {
  // Vem antes de `required` porque uma data digitada errada também deixa o campo sem valor
  matDatepickerParse: () => 'Informe uma data válida, no formato dd/mm/aaaa.',
  required: () => 'Este campo é obrigatório.',
  minlength: detalhes => `Informe pelo menos ${detalhes.requiredLength} caracteres.`,
  maxlength: detalhes => `Informe no máximo ${detalhes.requiredLength} caracteres.`,
  min: detalhes => `O valor mínimo é ${detalhes.min}.`,
  max: detalhes => `O valor máximo é ${detalhes.max}.`,
  naoInteiro: () => 'Informe um número inteiro.',
  email: () => 'O e-mail informado é inválido.',
  cpfInvalido: () => 'O CPF informado é inválido.',
  cnpjInvalido: () => 'O CNPJ informado é inválido.',
  telefoneInvalido: () => 'O telefone informado é inválido.',
  senhaFraca: () => 'Use 8 caracteres ou mais, com maiúscula, minúscula, número e símbolo.',
  diferente: () => 'As senhas não conferem.',
  matDatepickerMax: () => 'A data não pode ser futura.',
  matDatepickerMin: () => 'A data é anterior à permitida.'
};

export function obterMensagemDeErro(controle: AbstractControl | null): string {
  const erros = controle?.errors;

  if (!erros) return '';

  const tipo = Object.keys(MENSAGENS).find(chave => erros[chave]);
  return tipo ? MENSAGENS[tipo](erros[tipo]) : 'O valor informado é inválido.';
}
