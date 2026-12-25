import { Injectable } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class CondominioService extends CrudService<Condominio> {
  constructor() {
    super('condominios');
  }
}
