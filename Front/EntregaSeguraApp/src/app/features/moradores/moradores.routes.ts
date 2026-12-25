import { Routes } from '@angular/router';
import { CadastroDeMorador } from './cadastro-de-morador';
import { ListaDeMoradores } from './lista-de-moradores';

export default [
  { path: '', component: ListaDeMoradores },
  { path: 'novo', component: CadastroDeMorador },
  { path: ':id', component: CadastroDeMorador }
] satisfies Routes;
