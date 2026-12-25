import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeCondominio } from './cadastro-de-condominio';
import { ListaDeCondominios } from './lista-de-condominios';

export default rotasDoCadastro({
  lista: ListaDeCondominios,
  tituloDaLista: 'Condomínios',
  cadastro: CadastroDeCondominio,
  item: 'condomínio',
  tituloDeCriacao: 'Novo Condomínio',
  perfisQueCriam: [Perfil.Administrador]
});
