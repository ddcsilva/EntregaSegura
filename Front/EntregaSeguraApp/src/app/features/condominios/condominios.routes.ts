import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeCondominio } from './cadastro-de-condominio';
import { ListaDeCondominios } from './lista-de-condominios';

import { MapaCondominio } from './mapa';
export default [
  { path: ':id/mapa', title: 'Mapa do condomínio', component: MapaCondominio },
  ...rotasDoCadastro({
    lista: ListaDeCondominios,
    tituloDaLista: 'Condomínios',
    cadastro: CadastroDeCondominio,
    item: 'condomínio',
    tituloDeCriacao: 'Novo condomínio',
    perfisQueCriam: [Perfil.Administrador]
  })
];
