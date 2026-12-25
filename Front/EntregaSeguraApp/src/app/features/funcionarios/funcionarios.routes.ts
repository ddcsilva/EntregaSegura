import { Routes } from '@angular/router';
import { CadastroDeFuncionario } from './cadastro-de-funcionario';
import { ListaDeFuncionarios } from './lista-de-funcionarios';

export default [
  { path: '', component: ListaDeFuncionarios },
  { path: 'novo', component: CadastroDeFuncionario },
  { path: ':id', component: CadastroDeFuncionario }
] satisfies Routes;
