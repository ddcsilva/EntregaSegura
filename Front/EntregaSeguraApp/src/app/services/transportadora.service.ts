import { Service } from '@angular/core';
import { Transportadora } from '@app/models/transportadora.model';
import { CrudService } from './crud.service';

@Service()
export class TransportadoraService extends CrudService<Transportadora> {
  constructor() {
    super('transportadoras');
  }
}
