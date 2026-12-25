import { Service } from '@angular/core';
import { Funcionario } from './funcionario.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

@Service()
export class FuncionariosApi extends ApiDeCadastro<Funcionario> {
  constructor() {
    super('funcionarios');
  }
}
