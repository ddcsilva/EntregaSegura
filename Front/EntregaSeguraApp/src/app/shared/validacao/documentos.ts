// As mesmas regras são conferidas pela API; aqui servem para avisar antes de enviar. Um texto vazio não é válido.

const PESOS_CPF = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function cpfValido(texto: string): boolean {
  const cpf = removerMascara(texto);
  return /^\d{11}$/.test(cpf) && digitosConferem(cpf, PESOS_CPF);
}

/** Aceita o CNPJ numérico e o alfanumérico, emitido desde julho de 2026. */
export function cnpjValido(texto: string): boolean {
  const cnpj = removerMascara(texto).toUpperCase();
  return /^[0-9A-Z]{12}\d{2}$/.test(cnpj) && digitosConferem(cnpj, PESOS_CNPJ);
}

export function telefoneValido(texto: string): boolean {
  return /^[1-9]{2}9?[2-9]\d{7}$/.test(removerMascara(texto));
}

export function senhaForte(senha: string): boolean {
  return senha.length >= 8 && [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9\s]/].every(exigencia => exigencia.test(senha));
}

function removerMascara(valor: string): string {
  return valor.replace(/[.\-/() ]/g, '');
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
