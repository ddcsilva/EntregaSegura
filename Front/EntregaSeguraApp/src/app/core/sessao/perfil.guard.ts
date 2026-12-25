import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { Avisos } from '@app/core/avisos/avisos';
import { Perfil } from './perfil';
import { Sessao } from './sessao';

/** Rotas sem `data.perfis` ficam abertas a qualquer usuário autenticado. */
export const perfilGuard: CanActivateChildFn = rota => {
  const sessao = inject(Sessao);
  const perfis: Perfil[] | undefined = rota.data['perfis'];

  // Sem sessão ou com a senha provisória, quem redireciona é o autenticacaoGuard, que o Angular executa junto com este
  if (!perfis || !sessao.estaAutenticado() || sessao.usuario()?.deveTrocarSenha || sessao.possuiPerfil(...perfis))
    return true;

  inject(Avisos).aviso('Você não tem permissão para acessar esta página!');
  return inject(Router).parseUrl('/entregas');
};
