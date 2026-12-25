import { Routes } from '@angular/router';
import { CadastroDeUnidade } from './cadastro-de-unidade';
import { ListaDeUnidades } from './lista-de-unidades';

export default [
  { path: '', component: ListaDeUnidades },
  { path: 'novo', component: CadastroDeUnidade },
  { path: ':id', component: CadastroDeUnidade }
] satisfies Routes;
