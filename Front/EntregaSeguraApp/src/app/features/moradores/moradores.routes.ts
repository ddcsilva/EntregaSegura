import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { CadastroDeMorador } from './cadastro-de-morador';
import { ListaDeMoradores } from './lista-de-moradores';

export default rotasDoCadastro({
  lista: ListaDeMoradores,
  tituloDaLista: 'Moradores',
  cadastro: CadastroDeMorador,
  item: 'morador',
  tituloDeCriacao: 'Novo Morador'
});
