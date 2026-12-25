import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { Perfil } from './perfil';
import { Sessao } from './sessao';
import { Avisos } from '@app/core/avisos/avisos';

/** Rotas sem `data.perfis` ficam abertas a qualquer usuário autenticado. */
export const perfilGuard: CanActivateChildFn = rota => {
  const autenticacao = inject(Sessao);
  const router = inject(Router);
  const perfis: Perfil[] | undefined = rota.data['perfis'];

  // O Angular executa os guards em paralelo: sem sessão, quem redireciona é o autenticacaoGuard
  if (!autenticacao.estaAutenticado()) return router.parseUrl('/login');

  if (!perfis || autenticacao.possuiPerfil(...perfis)) return true;

  inject(Avisos).aviso('Você não tem permissão para acessar esta página!');
  return router.parseUrl('/entregas');
};
