import { Service } from '@angular/core';
import { Condominio } from './condominio.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

@Service()
export class CondominiosApi extends ApiDeCadastro<Condominio> {
  constructor() {
    super('condominios');
  }
}
