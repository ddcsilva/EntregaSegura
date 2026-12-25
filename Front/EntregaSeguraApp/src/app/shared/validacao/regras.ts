import {
  email as emailValido,
  max,
  maxDate,
  maxLength,
  min,
  minLength,
  PathKind,
  pattern,
  required,
  SchemaPath,
  SchemaPathRules,
  validate
} from '@angular/forms/signals';
import { hoje } from '@app/shared/datas/datas';
import { cnpjValido, cpfValido, senhaForte, telefoneValido } from './documentos';

type Campo<T, K extends PathKind> = SchemaPath<T, SchemaPathRules.Supported, K>;

export function obrigatorio<T, K extends PathKind>(campo: Campo<T, K>): void {
  required(campo, { message: 'Este campo é obrigatório.' });
}

export function textoObrigatorio<K extends PathKind>(campo: Campo<string, K>, maximo: number): void {
  obrigatorio(campo);
  minLength(campo, 2, { message: 'Informe pelo menos 2 caracteres.' });
  maxLength(campo, maximo, { message: `Informe no máximo ${maximo} caracteres.` });
}

export function email<K extends PathKind>(campo: Campo<string, K>): void {
  emailValido(campo, { message: 'O e-mail informado é inválido.' });
  maxLength(campo, 100, { message: 'Informe no máximo 100 caracteres.' });
}

export function cep<K extends PathKind>(campo: Campo<string, K>): void {
  pattern(campo, /^\d{8}$/, { message: 'O CEP informado é inválido.' });
}

export function inteiroEntre<K extends PathKind>(campo: Campo<number | null, K>, minimo: number, maximo: number): void {
  obrigatorio(campo);
  min(campo, minimo, { message: `O valor mínimo é ${minimo}.` });
  max(campo, maximo, { message: `O valor máximo é ${maximo}.` });
  validate(campo, ({ value }) => {
    const valor = value();
    return valor === null || Number.isInteger(valor)
      ? undefined
      : { kind: 'naoInteiro', message: 'Informe um número inteiro.' };
  });
}

/** O calendário também passa a oferecer só as datas permitidas. */
export function naoFutura<K extends PathKind>(campo: Campo<Date | null, K>): void {
  maxDate(campo, hoje(), { message: 'A data não pode ser futura.' });
}

export const cpf = regraDeTexto('cpf', cpfValido, 'O CPF informado é inválido.');
export const cnpj = regraDeTexto('cnpj', cnpjValido, 'O CNPJ informado é inválido.');
export const telefone = regraDeTexto('telefone', telefoneValido, 'O telefone informado é inválido.');
export const senhaNova = regraDeTexto(
  'senhaFraca',
  senhaForte,
  'Use 8 caracteres ou mais, com maiúscula, minúscula, número e símbolo.'
);

/** Não reclama do campo vazio: quem exige o preenchimento é `obrigatorio`. */
function regraDeTexto(kind: string, valido: (texto: string) => boolean, message: string) {
  return <K extends PathKind>(campo: Campo<string, K>): void =>
    validate(campo, ({ value }) => (!value() || valido(value()) ? undefined : { kind, message }));
}
