import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const PESOS_CPF = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

/** As mesmas regras são conferidas pela API; aqui servem para avisar antes de enviar. */
export class ValidadorCampos {
  static cpf(controle: AbstractControl): ValidationErrors | null {
    const cpf = removerMascara(controle.value);

    return !cpf || (/^\d{11}$/.test(cpf) && digitosConferem(cpf, PESOS_CPF)) ? null : { cpfInvalido: true };
  }

  /** Aceita o CNPJ numérico e o alfanumérico, emitido desde julho de 2026. */
  static cnpj(controle: AbstractControl): ValidationErrors | null {
    const cnpj = removerMascara(controle.value).toUpperCase();

    return !cnpj || (/^[0-9A-Z]{12}\d{2}$/.test(cnpj) && digitosConferem(cnpj, PESOS_CNPJ))
      ? null
      : { cnpjInvalido: true };
  }

  static telefone(controle: AbstractControl): ValidationErrors | null {
    const telefone = removerMascara(controle.value);

    return !telefone || /^[1-9]{2}9?[2-9]\d{7}$/.test(telefone) ? null : { telefoneInvalido: true };
  }

  static inteiroEntre(minimo: number, maximo: number): ValidatorFn {
    return ({ value: valor }) => {
      if (valor === null || valor === '') return null;
      if (!Number.isInteger(Number(valor))) return { naoInteiro: true };
      if (valor < minimo) return { min: { min: minimo } };
      return valor > maximo ? { max: { max: maximo } } : null;
    };
  }

  static senhaForte(controle: AbstractControl): ValidationErrors | null {
    const senha: string = controle.value ?? '';
    const atende =
      senha.length >= 8 &&
      /[a-z]/.test(senha) &&
      /[A-Z]/.test(senha) &&
      /\d/.test(senha) &&
      /[^a-zA-Z0-9\s]/.test(senha);

    return !senha || atende ? null : { senhaFraca: true };
  }

  /** Compara com outro campo do mesmo grupo. */
  static igualA(outroCampo: string): ValidatorFn {
    return controle => {
      const outro = controle.parent?.get(outroCampo);
      return !controle.value || controle.value === outro?.value ? null : { diferente: true };
    };
  }
}

function removerMascara(valor: unknown): string {
  return String(valor ?? '').replace(/[.\-/() ]/g, '');
}

/** Módulo 11 de CPF e CNPJ. Cada caractere vale seu código ASCII menos 48, então A = 17. */
function digitosConferem(documento: string, pesos: number[]): boolean {
  // Sequências como 111.111.111-11 passam no cálculo, mas não são documentos válidos
  if (/^(.)\1*$/.test(documento)) return false;

  const base = documento.slice(0, -2);
  const primeiro = calcularDigito(base, pesos.slice(1));
  const segundo = calcularDigito(base + primeiro, pesos);

  return documento.endsWith(primeiro + segundo);
}

function calcularDigito(texto: string, pesos: number[]): string {
  const soma = [...texto].reduce((total, caractere, i) => total + (caractere.charCodeAt(0) - 48) * pesos[i], 0);
  const resto = soma % 11;

  return String(resto < 2 ? 0 : 11 - resto);
}
