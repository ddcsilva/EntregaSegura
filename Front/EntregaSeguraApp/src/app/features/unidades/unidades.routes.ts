import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { alteracoesNaoSalvasGuard } from '@app/core/cadastro/cadastro';
import { idNumericoGuard } from '@app/core/cadastro/rotas-do-cadastro';
import { CadastroDeUnidade } from './cadastro-de-unidade';
import { Unidade } from './unidade.model';

const localizar: CanActivateFn = rota => {
  const router = inject(Router);
  const id = rota.paramMap.get('id');
  const condominio = Number(rota.queryParamMap.get('condominio'));
  const inicio = router.createUrlTree(['/condominios']);
  if (!id)
    return condominio
      ? router.createUrlTree(['/condominios', condominio, 'mapa'], {
          queryParams: { ...rota.queryParams, condominio: null, vista: 'lista' }
        })
      : inicio;
  return inject(HttpClient)
    .get<Unidade>(URL_API + '/unidades/' + id)
    .pipe(
      map(u =>
        router.createUrlTree(['/condominios', u.condominioId, 'mapa'], {
          queryParams: { bloco: u.bloco, unidade: u.id }
        })
      ),
      catchError(() => of(inicio))
    );
};
const rotas: Routes = [
  { path: '', pathMatch: 'full', canActivate: [localizar], children: [] },
  { path: 'novo', title: 'Nova unidade', component: CadastroDeUnidade, canDeactivate: [alteracoesNaoSalvasGuard] },
  {
    path: ':id/editar',
    title: 'Editar unidade',
    component: CadastroDeUnidade,
    canDeactivate: [alteracoesNaoSalvasGuard]
  },
  { path: ':id', canMatch: [idNumericoGuard], canActivate: [localizar], children: [] }
];
export default rotas;
