import { CargoFuncionario } from './enums/cargo-funcionario.enum';
import { CadastroDePessoa } from './pessoa.model';

export interface Funcionario extends CadastroDePessoa {
  cargo: CargoFuncionario;
  /** Datas sem horário, no formato aaaa-mm-dd. */
  dataAdmissao: string;
  dataDemissao: string | null;
  condominioId: number;
  nomeCondominio: string;
}
