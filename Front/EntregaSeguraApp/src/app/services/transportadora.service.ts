import { Injectable } from '@angular/core';
import { Transportadora } from '@app/models/transportadora.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class TransportadoraService extends CrudService<Transportadora> {
  constructor() {
    super('transportadoras');
  }
}
