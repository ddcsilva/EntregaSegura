import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { ConfirmarRetiradaDados, Entrega, PaginaEntregas, ResumoEntregas, Tiquete } from './entrega.model';

@Service()
export class EntregasApi extends ApiDeCadastro<Entrega> {
  constructor() {
    super('entregas');
  }

  public pagina(parametros: () => Record<string, string | number> | undefined) {
    return httpResource<PaginaEntregas>(() => {
      const params = parametros();
      return params ? { url: this.url + '/pagina', params } : undefined;
    });
  }

  public tiquetes(status: 'pendentes' | 'retirada' | 'autorizacoes') {
    return httpResource<{ total: number; itens: Tiquete[] }>(() => ({
      url: this.url + '/tiquetes',
      params: { status }
    }));
  }

  public volumes() {
    return httpResource<Record<number, number>>(() => this.url + '/volumes-por-transportadora');
  }

  public resumo() {
    return httpResource<ResumoEntregas>(() => this.url + '/resumo');
  }

  public confirmarRetirada(id: number, dados?: ConfirmarRetiradaDados): Observable<void> {
    return this.http.put<void>(`${this.url}/confirmar-retirada/${id}`, dados ?? null);
  }

  public notificar(id: number): Observable<void> {
    return this.http.put<void>(`${this.url}/notificar-entrega/${id}`, null);
  }
}
