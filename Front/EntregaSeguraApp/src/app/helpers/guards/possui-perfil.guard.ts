import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateChild, Router, UrlTree } from '@angular/router';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { MensagensService } from '@app/shared/services/mensagens.service';

/** Rotas sem `data.perfis` ficam abertas a qualquer usuário autenticado. */
@Injectable({ providedIn: 'root' })
export class PossuiPerfilGuard implements CanActivateChild {
  constructor(
    private readonly autenticacaoService: AutenticacaoService,
    private readonly mensagens: MensagensService,
    private readonly router: Router
  ) { }

  canActivateChild(rota: ActivatedRouteSnapshot): boolean | UrlTree {
    const perfis: PerfilUsuario[] | undefined = rota.data['perfis'];

    // O Angular executa os guards em paralelo: sem sessão, quem redireciona é o AutenticacaoGuard
    if (!this.autenticacaoService.estaAutenticado()) return this.router.parseUrl('/login');

    if (!perfis || this.autenticacaoService.possuiPerfil(...perfis)) return true;

    this.mensagens.aviso('Você não tem permissão para acessar esta página!');
    return this.router.parseUrl('/entregas');
  }
}
