import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateChild, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AutenticacaoService } from '@app/services/autenticacao.service';

export const ROTA_ALTERAR_SENHA = '/alterar-senha';

@Injectable({ providedIn: 'root' })
export class AutenticacaoGuard implements CanActivateChild {
  constructor(
    private readonly autenticacaoService: AutenticacaoService,
    private readonly router: Router
  ) { }

  canActivateChild(_: ActivatedRouteSnapshot, estado: RouterStateSnapshot): boolean | UrlTree {
    if (!this.autenticacaoService.estaAutenticado()) {
      return this.router.parseUrl('/login');
    }

    if (this.autenticacaoService.sessao?.deveTrocarSenha && estado.url !== ROTA_ALTERAR_SENHA) {
      return this.router.parseUrl(ROTA_ALTERAR_SENHA);
    }

    return true;
  }
}
