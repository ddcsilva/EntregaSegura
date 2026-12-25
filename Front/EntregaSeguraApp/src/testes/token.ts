import { Perfil } from '@app/core/sessao/perfil';

/** Token sem assinatura válida: o front só lê o conteúdo. */
export function criarToken(
  perfil: Perfil,
  opcoes: { expiraEmSegundos?: number; deveTrocarSenha?: boolean; email?: string } = {}
): string {
  const codificar = (valor: object) =>
    btoa(JSON.stringify(valor)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  const claims = {
    Nome: 'Pessoa de Teste',
    Email: opcoes.email ?? 'teste@exemplo.com.br',
    Perfil: perfil,
    DeveTrocarSenha: opcoes.deveTrocarSenha ?? false,
    exp: Math.floor(Date.now() / 1000) + (opcoes.expiraEmSegundos ?? 3600)
  };

  return `${codificar({ alg: 'HS256', typ: 'JWT' })}.${codificar(claims)}.assinatura`;
}
