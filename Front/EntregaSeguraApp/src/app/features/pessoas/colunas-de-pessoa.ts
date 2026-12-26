import { formatarTelefone } from '@app/shared/formatar';
import { Coluna } from '@app/shared/tabela/coluna';
import { CadastroDePessoa } from './pessoa.model';

export const COLUNA_NOME: Coluna<CadastroDePessoa> = {
  id: 'nome',
  titulo: 'Nome',
  valor: ({ pessoa }) => pessoa.nome,
  noCartao: 'titulo'
};

export const COLUNA_TELEFONE: Coluna<CadastroDePessoa> = {
  id: 'telefone',
  semQuebra: true,
  titulo: 'Telefone',
  valor: ({ pessoa }) => pessoa.telefone,
  texto: ({ pessoa }) => formatarTelefone(pessoa.telefone)
};
