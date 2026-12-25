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
}

export interface UsuarioLogado extends DadosDaSessao {
  foto: string | null;
}
