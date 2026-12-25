import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { CadastroDeUnidade } from './cadastro-de-unidade';
import { ListaDeUnidades } from './lista-de-unidades';

export default rotasDoCadastro({
  lista: ListaDeUnidades,
  tituloDaLista: 'Unidades',
  cadastro: CadastroDeUnidade,
  item: 'unidade',
  tituloDeCriacao: 'Nova unidade'
});
