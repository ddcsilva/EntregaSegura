/** Senhas definidas por verificar.mjs, as mesmas que a API recebe na configuração. */
export const SENHA_PROVISORIA = process.env.E2E_SENHA_PROVISORIA!;
export const SENHA_DE_DEMONSTRACAO = process.env.E2E_SENHA_DE_DEMONSTRACAO!;
export const NOVA_SENHA = 'Definitiva@456';

/** Usuários e cadastros criados por DadosDeDemonstracao.cs. */
export const LOGINS = {
  administrador: 'admin',
  sindico: 'sindico@exemplo.com.br',
  funcionario: 'porteiro@exemplo.com.br',
  morador: 'morador@exemplo.com.br'
};
export const BOA_VISTA = 'Condomínio Boa Vista';
export const JARDIM_DAS_FLORES = 'Condomínio Jardim das Flores';
export const TRANSPORTADORA = 'Transportadora Exemplo';

export interface Pessoa {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
}

/** O número deve ser único entre todos os testes: dele saem o CPF, o telefone e o e-mail. */
export function criarPessoa(nome: string, numero: number): Pessoa {
  return {
    nome,
    cpf: comDigitos(String(700_000_000 + numero), [10, 9, 8, 7, 6, 5, 4, 3, 2]),
    telefone: `1197000${String(numero).padStart(4, '0')}`,
    email: `pessoa${numero}@exemplo.com.br`
  };
}

/** Completa os 12 primeiros caracteres, que podem ter letras, com os dígitos verificadores. */
export function criarCnpj(base: string): string {
  return comDigitos(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
}

export function hoje(): string {
  return new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function comDigitos(base: string, pesos: number[]): string {
  const primeiro = digito(base, pesos);
  const segundo = digito(base + primeiro, [pesos[0] + 1, ...pesos]);
  return base + primeiro + segundo;
}

function digito(texto: string, pesos: number[]): string {
  const soma = [...texto].reduce((total, caractere, i) => total + (caractere.charCodeAt(0) - 48) * pesos[i], 0);
  const resto = soma % 11;
  return String(resto < 2 ? 0 : 11 - resto);
}
