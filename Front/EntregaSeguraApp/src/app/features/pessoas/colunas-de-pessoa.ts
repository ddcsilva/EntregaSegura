import { formatarTelefone } from '@app/shared/formatar';
import { Coluna } from '@app/shared/tabela/coluna';
import { CadastroDePessoa } from './pessoa.model';

/** Primeiras colunas das listas de moradores e de funcionários. */
export const COLUNAS_DE_PESSOA: readonly Coluna<CadastroDePessoa>[] = [
  { id: 'nome', titulo: 'Nome', valor: ({ pessoa }) => pessoa.nome, noCartao: 'titulo' },
  {
    id: 'telefone',
    semQuebra: true,
    titulo: 'Telefone',
    valor: ({ pessoa }) => pessoa.telefone,
    texto: ({ pessoa }) => formatarTelefone(pessoa.telefone)
  }
];
