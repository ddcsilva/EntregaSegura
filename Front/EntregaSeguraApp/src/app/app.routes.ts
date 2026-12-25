import { Routes } from '@angular/router';
import { AlterarSenha } from '@app/features/acesso/alterar-senha';
import { ListaDeCondominios } from '@app/features/condominios/lista-de-condominios';
import { CadastroDeCondominio } from '@app/features/condominios/cadastro-de-condominio';
import { CadastroDeEntrega } from '@app/features/entregas/cadastro-de-entrega';
import { ListaDeEntregas } from '@app/features/entregas/lista-de-entregas';
import { CadastroDeFuncionario } from '@app/features/funcionarios/cadastro-de-funcionario';
import { ListaDeFuncionarios } from '@app/features/funcionarios/lista-de-funcionarios';
import { Login } from '@app/features/acesso/login';
import { PERFIS_POR_AREA } from '@app/core/layout/itens-do-menu';
import { Layout } from '@app/core/layout/layout';
import { CadastroDeMorador } from '@app/features/moradores/cadastro-de-morador';
import { ListaDeMoradores } from '@app/features/moradores/lista-de-moradores';
import { CadastroDeTransportadora } from '@app/features/transportadoras/cadastro-de-transportadora';
import { ListaDeTransportadoras } from '@app/features/transportadoras/lista-de-transportadoras';
import { CadastroDeUnidade } from '@app/features/unidades/cadastro-de-unidade';
import { ListaDeUnidades } from '@app/features/unidades/lista-de-unidades';
import { autenticacaoGuard } from '@app/core/sessao/autenticacao.guard';
import { perfilGuard } from '@app/core/sessao/perfil.guard';
import { Perfil } from '@app/core/sessao/perfil';

// Quando a criação ou o detalhe é mais restrito que a lista, a rota vem antes de `:id` e declara os próprios perfis
export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivateChild: [autenticacaoGuard, perfilGuard],
    children: [
      { path: '', redirectTo: 'entregas', pathMatch: 'full' },
      { path: 'alterar-senha', component: AlterarSenha },

      { path: 'condominios', component: ListaDeCondominios, data: { perfis: PERFIS_POR_AREA.condominios } },
      { path: 'condominios/novo', component: CadastroDeCondominio, data: { perfis: [Perfil.Administrador] } },
      { path: 'condominios/:id', component: CadastroDeCondominio, data: { perfis: PERFIS_POR_AREA.condominios } },

      { path: 'unidades', component: ListaDeUnidades, data: { perfis: PERFIS_POR_AREA.unidades } },
      { path: 'unidades/:id', component: CadastroDeUnidade, data: { perfis: PERFIS_POR_AREA.unidades } },

      { path: 'moradores', component: ListaDeMoradores, data: { perfis: PERFIS_POR_AREA.moradores } },
      { path: 'moradores/:id', component: CadastroDeMorador, data: { perfis: PERFIS_POR_AREA.moradores } },

      { path: 'entregas', component: ListaDeEntregas, data: { perfis: PERFIS_POR_AREA.entregas } },
      {
        path: 'entregas/novo',
        component: CadastroDeEntrega,
        data: { perfis: [Perfil.Sindico, Perfil.Funcionario] }
      },
      {
        path: 'entregas/:id',
        component: CadastroDeEntrega,
        data: { perfis: [Perfil.Administrador, Perfil.Sindico, Perfil.Funcionario] }
      },

      { path: 'funcionarios', component: ListaDeFuncionarios, data: { perfis: PERFIS_POR_AREA.funcionarios } },
      { path: 'funcionarios/:id', component: CadastroDeFuncionario, data: { perfis: PERFIS_POR_AREA.funcionarios } },

      { path: 'transportadoras', component: ListaDeTransportadoras, data: { perfis: PERFIS_POR_AREA.transportadoras } },
      { path: 'transportadoras/:id', component: CadastroDeTransportadora, data: { perfis: PERFIS_POR_AREA.transportadoras } }
    ]
  },
  { path: '**', redirectTo: 'entregas' }
];
