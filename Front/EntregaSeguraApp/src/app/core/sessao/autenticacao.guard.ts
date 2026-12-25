import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { Sessao } from './sessao';

export const ROTA_ALTERAR_SENHA = '/alterar-senha';

export const autenticacaoGuard: CanActivateChildFn = (_, estado) => {
  const autenticacao = inject(Sessao);
  const router = inject(Router);

  if (!autenticacao.estaAutenticado()) return router.parseUrl('/login');

  return autenticacao.sessao?.deveTrocarSenha && estado.url !== ROTA_ALTERAR_SENHA
    ? router.parseUrl(ROTA_ALTERAR_SENHA)
    : true;
};
