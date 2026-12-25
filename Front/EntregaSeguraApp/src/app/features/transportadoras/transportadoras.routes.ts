import { Routes } from '@angular/router';
import { CadastroDeTransportadora } from './cadastro-de-transportadora';
import { ListaDeTransportadoras } from './lista-de-transportadoras';

export default [
  { path: '', component: ListaDeTransportadoras },
  { path: 'novo', component: CadastroDeTransportadora },
  { path: ':id', component: CadastroDeTransportadora }
] satisfies Routes;
