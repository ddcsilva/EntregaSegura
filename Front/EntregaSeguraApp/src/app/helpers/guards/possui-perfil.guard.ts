import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { MensagensService } from '@app/shared/services/mensagens.service';

/** Rotas sem `data.perfis` ficam abertas a qualquer usuário autenticado. */
export const possuiPerfilGuard: CanActivateChildFn = rota => {
  const autenticacao = inject(AutenticacaoService);
  const router = inject(Router);
  const perfis: PerfilUsuario[] | undefined = rota.data['perfis'];

  // O Angular executa os guards em paralelo: sem sessão, quem redireciona é o autenticacaoGuard
  if (!autenticacao.estaAutenticado()) return router.parseUrl('/login');

  if (!perfis || autenticacao.possuiPerfil(...perfis)) return true;

  inject(MensagensService).aviso('Você não tem permissão para acessar esta página!');
  return router.parseUrl('/entregas');
};
