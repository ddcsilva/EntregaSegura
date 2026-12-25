import { LOGINS } from './dados';

export type Perfil = keyof typeof LOGINS;

const TODOS: Perfil[] = ['administrador', 'sindico', 'funcionario', 'morador'];
const GESTAO: Perfil[] = ['administrador', 'sindico'];
const EQUIPE: Perfil[] = ['administrador', 'sindico', 'funcionario'];

/** Menu e endereço de cada área, com os perfis que podem abri-la. */
export const AREAS: { menu: string; caminho: string; perfis: Perfil[] }[] = [
  { menu: 'Início', caminho: '/inicio', perfis: TODOS },
  { menu: 'Condomínios', caminho: '/condominios', perfis: GESTAO },
  { menu: 'Unidades', caminho: '/unidades', perfis: GESTAO },
  { menu: 'Moradores', caminho: '/moradores', perfis: GESTAO },
  { menu: 'Entregas', caminho: '/entregas', perfis: TODOS },
  { menu: 'Funcionários', caminho: '/funcionarios', perfis: GESTAO },
  { menu: 'Transportadoras', caminho: '/transportadoras', perfis: EQUIPE }
];

/** A mesma tabela de permissões do README, cobrada direto na API. A matriz completa está em PermissoesTests.cs. */
export const ROTAS: { metodo: string; rota: string; perfis: Perfil[] }[] = [
  { metodo: 'GET', rota: '/api/condominios', perfis: GESTAO },
  { metodo: 'POST', rota: '/api/condominios', perfis: ['administrador'] },
  { metodo: 'DELETE', rota: '/api/condominios/999999', perfis: ['administrador'] },
  { metodo: 'GET', rota: '/api/unidades', perfis: GESTAO },
  { metodo: 'DELETE', rota: '/api/unidades/999999', perfis: GESTAO },
  { metodo: 'GET', rota: '/api/moradores', perfis: GESTAO },
  { metodo: 'GET', rota: '/api/moradores/resumo', perfis: EQUIPE },
  { metodo: 'DELETE', rota: '/api/moradores/999999', perfis: GESTAO },
  { metodo: 'GET', rota: '/api/funcionarios', perfis: GESTAO },
  { metodo: 'POST', rota: '/api/funcionarios', perfis: GESTAO },
  { metodo: 'GET', rota: '/api/transportadoras', perfis: EQUIPE },
  { metodo: 'DELETE', rota: '/api/transportadoras/999999', perfis: EQUIPE },
  { metodo: 'GET', rota: '/api/entregas', perfis: TODOS },
  { metodo: 'POST', rota: '/api/entregas', perfis: ['sindico', 'funcionario'] },
  { metodo: 'DELETE', rota: '/api/entregas/999999', perfis: EQUIPE }
];
