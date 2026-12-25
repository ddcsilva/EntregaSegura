import { Service } from '@angular/core';
import { Funcionario } from '@app/models/funcionario.model';
import { CadastroDePessoaService } from './cadastro-de-pessoa.service';

@Service()
export class FuncionarioService extends CadastroDePessoaService<Funcionario> {
  constructor() {
    super('funcionarios');
  }
}
