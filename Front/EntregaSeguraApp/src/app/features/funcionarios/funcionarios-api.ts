import { Service } from '@angular/core';
import { Funcionario } from './funcionario.model';
import { ApiDePessoas } from '@app/features/pessoas';

@Service()
export class FuncionariosApi extends ApiDePessoas<Funcionario> {
  constructor() {
    super('funcionarios');
  }
}
