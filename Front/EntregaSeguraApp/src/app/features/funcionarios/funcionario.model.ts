import { Cargo } from './cargo';
import { CadastroDePessoa } from '@app/features/pessoas';

export interface Funcionario extends CadastroDePessoa {
  cargo: Cargo;
  /** Datas sem horário, no formato aaaa-mm-dd. */
  dataAdmissao: string;
  dataDemissao: string | null;
  condominioId: number;
  nomeCondominio: string;
}
