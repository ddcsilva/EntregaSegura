import { Service } from '@angular/core';
import { Transportadora } from './transportadora.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

@Service()
export class TransportadorasApi extends ApiDeCadastro<Transportadora> {
  constructor() {
    super('transportadoras');
  }
}
