import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { CadastroDeEntrega } from './cadastro-de-entrega';
import { ListaDeEntregas } from './lista-de-entregas';

export default rotasDoCadastro({
  lista: ListaDeEntregas,
  tituloDaLista: 'Entregas',
  cadastro: CadastroDeEntrega,
  item: 'entrega',
  tituloDeCriacao: 'Nova Entrega',
  perfisQueCriam: [Perfil.Sindico, Perfil.Funcionario],
  perfisQueAbrem: [Perfil.Administrador, Perfil.Sindico, Perfil.Funcionario]
});
