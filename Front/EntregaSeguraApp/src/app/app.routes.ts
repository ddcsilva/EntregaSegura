import { Routes } from '@angular/router';
import { PERFIS_POR_AREA } from '@app/core/layout/itens-do-menu';
import { autenticacaoGuard, visitanteGuard } from '@app/core/sessao/autenticacao.guard';
import { perfilGuard } from '@app/core/sessao/perfil.guard';

/** Cada área é carregada só quando é aberta. Uma rota mais restrita que a área declara os próprios perfis. */
export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    canActivate: [visitanteGuard],
    loadComponent: () => import('@app/features/acesso/login').then(m => m.Login)
  },
  {
    path: '',
    loadComponent: () => import('@app/core/layout/layout').then(m => m.Layout),
    canActivateChild: [autenticacaoGuard, perfilGuard],
    children: [
      { path: '', redirectTo: 'entregas', pathMatch: 'full' },
      {
        path: 'alterar-senha',
        title: 'Alterar senha',
        loadComponent: () => import('@app/features/acesso/alterar-senha').then(m => m.AlterarSenha)
      },
      {
        path: 'condominios',
        data: { perfis: PERFIS_POR_AREA.condominios },
        loadChildren: () => import('@app/features/condominios/condominios.routes')
      },
      {
        path: 'unidades',
        data: { perfis: PERFIS_POR_AREA.unidades },
        loadChildren: () => import('@app/features/unidades/unidades.routes')
      },
      {
        path: 'moradores',
        data: { perfis: PERFIS_POR_AREA.moradores },
        loadChildren: () => import('@app/features/moradores/moradores.routes')
      },
      {
        path: 'entregas',
        data: { perfis: PERFIS_POR_AREA.entregas },
        loadChildren: () => import('@app/features/entregas/entregas.routes')
      },
      {
        path: 'funcionarios',
        data: { perfis: PERFIS_POR_AREA.funcionarios },
        loadChildren: () => import('@app/features/funcionarios/funcionarios.routes')
      },
      {
        path: 'transportadoras',
        data: { perfis: PERFIS_POR_AREA.transportadoras },
        loadChildren: () => import('@app/features/transportadoras/transportadoras.routes')
      },
      {
        path: '**',
        title: 'Página não encontrada',
        loadComponent: () => import('@app/features/acesso/pagina-nao-encontrada').then(m => m.PaginaNaoEncontrada)
      }
    ]
  }
];
