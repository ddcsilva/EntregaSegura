export interface Pessoa {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
}

/** Cadastro de uma pessoa que recebe um usuário para entrar no sistema. */
export interface CadastroDePessoa {
  id: number;
  pessoa: Pessoa;
  /** Informado só na resposta do cadastro. */
  acessoEnviado?: boolean;
}
