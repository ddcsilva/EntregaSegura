import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { ROTA_DE_LOGIN, Sessao, VOLTAR_PARA } from './sessao';

export const ROTA_ALTERAR_SENHA = '/alterar-senha';

export const autenticacaoGuard: CanActivateChildFn = (_, { url }) => {
  const sessao = inject(Sessao);
  const router = inject(Router);

  if (!sessao.estaAutenticado()) {
    return router.createUrlTree([ROTA_DE_LOGIN], { queryParams: url === '/' ? {} : { [VOLTAR_PARA]: url } });
  }

  return sessao.usuario()?.deveTrocarSenha && url !== ROTA_ALTERAR_SENHA ? router.parseUrl(ROTA_ALTERAR_SENHA) : true;
};

/** Quem já entrou não precisa ver a tela de login. */
export const visitanteGuard: CanActivateFn = () => !inject(Sessao).estaAutenticado() || inject(Router).parseUrl('/');
