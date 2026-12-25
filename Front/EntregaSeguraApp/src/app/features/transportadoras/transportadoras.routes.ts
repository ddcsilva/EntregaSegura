import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { CadastroDeTransportadora } from './cadastro-de-transportadora';
import { ListaDeTransportadoras } from './lista-de-transportadoras';

export default rotasDoCadastro({
  lista: ListaDeTransportadoras,
  tituloDaLista: 'Transportadoras',
  cadastro: CadastroDeTransportadora,
  item: 'transportadora',
  tituloDeCriacao: 'Nova transportadora'
});
