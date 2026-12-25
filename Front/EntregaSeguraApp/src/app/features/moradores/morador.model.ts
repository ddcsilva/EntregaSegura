import { CadastroDePessoa } from '@app/features/pessoas';

export interface Morador extends CadastroDePessoa {
  ramal: number;
  condominioId: number;
  unidadeId: number;
  nomeCondominio: string;
  descricaoUnidade: string;
}

export interface MoradorResumo {
  id: number;
  nome: string;
  descricaoUnidade: string;
}
