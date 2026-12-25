import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Entrega } from './entrega.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

@Service()
export class EntregasApi extends ApiDeCadastro<Entrega> {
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
