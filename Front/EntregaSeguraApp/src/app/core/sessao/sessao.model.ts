import { Perfil } from './perfil';

export interface Credenciais {
  login: string;
  senha: string;
}

/** Dados do usuário lidos do token. Servem só para a tela: quem decide as permissões é a API. */
export interface DadosDaSessao {
  nome: string;
  email: string;
  perfil: Perfil;
  deveTrocarSenha: boolean;
  /** Em milissegundos, como `Date.now()`. */
  expiraEm: number;
}

export interface UsuarioLogado {
  nome: string;
  email: string;
  perfil: Perfil;
  deveTrocarSenha: boolean;
  foto: string | null;
}
