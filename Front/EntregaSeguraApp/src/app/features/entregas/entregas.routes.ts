import { Routes } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeEntrega } from './cadastro-de-entrega';
import { ListaDeEntregas } from './lista-de-entregas';

export default [
  { path: '', component: ListaDeEntregas },
  { path: 'novo', component: CadastroDeEntrega, data: { perfis: [Perfil.Sindico, Perfil.Funcionario] } },
  {
    path: ':id',
    component: CadastroDeEntrega,
    data: { perfis: [Perfil.Administrador, Perfil.Sindico, Perfil.Funcionario] }
  }
] satisfies Routes;
