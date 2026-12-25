import { rotasDoCadastro } from '@app/core/cadastro/rotas-do-cadastro';
import { CadastroDeFuncionario } from './cadastro-de-funcionario';
import { ListaDeFuncionarios } from './lista-de-funcionarios';

export default rotasDoCadastro({
  lista: ListaDeFuncionarios,
  tituloDaLista: 'Funcionários',
  cadastro: CadastroDeFuncionario,
  item: 'funcionário',
  tituloDeCriacao: 'Novo Funcionário'
});
