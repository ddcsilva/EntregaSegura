import { Routes } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeCondominio } from './cadastro-de-condominio';
import { ListaDeCondominios } from './lista-de-condominios';

export default [
  { path: '', component: ListaDeCondominios },
  { path: 'novo', component: CadastroDeCondominio, data: { perfis: [Perfil.Administrador] } },
  { path: ':id', component: CadastroDeCondominio }
] satisfies Routes;
