import { Service } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { CrudService } from './crud.service';

@Service()
export class CondominioService extends CrudService<Condominio> {
  constructor() {
    super('condominios');
  }
}
