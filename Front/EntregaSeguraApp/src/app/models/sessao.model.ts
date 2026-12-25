import { PerfilUsuario } from './enums/perfil-usuario.enum';

export interface Credenciais {
  login: string;
  senha: string;
}

/** Dados do usuário lidos do token. Servem só para a tela: quem decide as permissões é a API. */
export interface Sessao {
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  deveTrocarSenha: boolean;
}

export interface UsuarioLogado extends Sessao {
  foto: string | null;
}
