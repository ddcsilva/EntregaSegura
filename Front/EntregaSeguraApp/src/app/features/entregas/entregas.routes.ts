import { Routes } from '@angular/router';
import { alteracoesNaoSalvasGuard } from '@app/core/cadastro/cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeEntrega } from './cadastro-de-entrega';
import { DetalhesDaEntrega } from './detalhes-da-entrega';
import { ListaDeEntregas } from './lista-de-entregas';

const rotas: Routes = [
  { path: '', title: 'Entregas', component: ListaDeEntregas },
  {
    path: 'novo',
    title: 'Nova entrega',
    component: CadastroDeEntrega,
    canDeactivate: [alteracoesNaoSalvasGuard],
    data: { perfis: [Perfil.Sindico, Perfil.Funcionario] }
  },
  {
    path: ':id',
    title: 'Detalhes da entrega',
    component: DetalhesDaEntrega,
    data: { perfis: [Perfil.Administrador, Perfil.Sindico, Perfil.Funcionario, Perfil.Morador] }
  },
  {
    path: ':id/editar',
    title: 'Edição de entrega',
    component: CadastroDeEntrega,
    canDeactivate: [alteracoesNaoSalvasGuard],
    data: { perfis: [Perfil.Administrador, Perfil.Sindico, Perfil.Funcionario] }
  }
];

export default rotas;
