import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Entrega } from '@app/models/entrega.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class EntregaService extends CrudService<Entrega> {
  constructor() {
    super('entregas');
  }

  public confirmarRetirada(id: number): Observable<void> {
    return this.http.put<void>(`${this.url}/confirmar-retirada/${id}`, null);
  }

  public notificar(id: number): Observable<void> {
    return this.http.put<void>(`${this.url}/notificar-entrega/${id}`, null);
  }
}
