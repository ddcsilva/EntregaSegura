import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AlterarSenhaComponent } from './components/alterar-senha/alterar-senha.component';
import { CondominiosComponent } from './components/condominios/condominios.component';
import { DetalhesCondominioComponent } from './components/condominios/detalhes-condominio/detalhes-condominio.component';
import { DetalhesEntregaComponent } from './components/entregas/detalhes-entrega/detalhes-entrega.component';
import { EntregasComponent } from './components/entregas/entregas.component';
import { DetalhesFuncionarioComponent } from './components/funcionarios/detalhes-funcionario/detalhes-funcionario.component';
import { FuncionariosComponent } from './components/funcionarios/funcionarios.component';
import { LoginComponent } from './components/login/login.component';
import { PERFIS_POR_AREA } from './components/main/itens-do-menu';
import { MainComponent } from './components/main/main.component';
import { DetalhesMoradorComponent } from './components/moradores/detalhes-morador/detalhes-morador.component';
import { MoradoresComponent } from './components/moradores/moradores.component';
import { DetalhesTransportadoraComponent } from './components/transportadoras/detalhes-transportadora/detalhes-transportadora.component';
import { TransportadorasComponent } from './components/transportadoras/transportadoras.component';
import { DetalhesUnidadeComponent } from './components/unidades/detalhes-unidade/detalhes-unidade.component';
import { UnidadesComponent } from './components/unidades/unidades.component';
import { AutenticacaoGuard } from './helpers/guards/autenticacao.guard';
import { PossuiPerfilGuard } from './helpers/guards/possui-perfil.guard';
import { PerfilUsuario } from './models/enums/perfil-usuario.enum';

// Quando a criação ou o detalhe é mais restrito que a lista, a rota vem antes de `:id` e declara os próprios perfis
const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainComponent,
    canActivateChild: [AutenticacaoGuard, PossuiPerfilGuard],
    children: [
      { path: '', redirectTo: 'entregas', pathMatch: 'full' },
      { path: 'alterar-senha', component: AlterarSenhaComponent },

      { path: 'condominios', component: CondominiosComponent, data: { perfis: PERFIS_POR_AREA.condominios } },
      { path: 'condominios/novo', component: DetalhesCondominioComponent, data: { perfis: [PerfilUsuario.Administrador] } },
      { path: 'condominios/:id', component: DetalhesCondominioComponent, data: { perfis: PERFIS_POR_AREA.condominios } },

      { path: 'unidades', component: UnidadesComponent, data: { perfis: PERFIS_POR_AREA.unidades } },
      { path: 'unidades/:id', component: DetalhesUnidadeComponent, data: { perfis: PERFIS_POR_AREA.unidades } },

      { path: 'moradores', component: MoradoresComponent, data: { perfis: PERFIS_POR_AREA.moradores } },
      { path: 'moradores/:id', component: DetalhesMoradorComponent, data: { perfis: PERFIS_POR_AREA.moradores } },

      { path: 'entregas', component: EntregasComponent, data: { perfis: PERFIS_POR_AREA.entregas } },
      {
        path: 'entregas/novo',
        component: DetalhesEntregaComponent,
        data: { perfis: [PerfilUsuario.Sindico, PerfilUsuario.Funcionario] }
      },
      {
        path: 'entregas/:id',
        component: DetalhesEntregaComponent,
        data: { perfis: [PerfilUsuario.Administrador, PerfilUsuario.Sindico, PerfilUsuario.Funcionario] }
      },

      { path: 'funcionarios', component: FuncionariosComponent, data: { perfis: PERFIS_POR_AREA.funcionarios } },
      { path: 'funcionarios/:id', component: DetalhesFuncionarioComponent, data: { perfis: PERFIS_POR_AREA.funcionarios } },

      { path: 'transportadoras', component: TransportadorasComponent, data: { perfis: PERFIS_POR_AREA.transportadoras } },
      { path: 'transportadoras/:id', component: DetalhesTransportadoraComponent, data: { perfis: PERFIS_POR_AREA.transportadoras } }
    ]
  },
  { path: '**', redirectTo: 'entregas' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
