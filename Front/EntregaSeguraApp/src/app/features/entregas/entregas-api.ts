import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';

@Service()
export class EntregasApi extends ApiDeCadastro<Entrega> {
  constructor() {
    super('entregas');
  }

  public confirmarRetirada(id: number, dados?: ConfirmarRetiradaDados): Observable<void> {
    return this.http.put<void>(`${this.url}/confirmar-retirada/${id}`, dados ?? null);
  }

  public notificar(id: number): Observable<void> {
    return this.http.put<void>(`${this.url}/notificar-entrega/${id}`, null);
  }
}
