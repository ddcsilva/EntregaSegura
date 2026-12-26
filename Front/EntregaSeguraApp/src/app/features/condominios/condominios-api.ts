import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { URL_API } from '@app/core/api/url-api';
import { Condominio } from './condominio.model';

@Service()
export class CondominiosApi extends ApiDeCadastro<Condominio> {
  constructor() {
    super('condominios');
  }

  /** Cria todas as unidades do condomínio, conforme os blocos, andares e unidades por andar informados nele. */
  public criarUnidades(
    condominio: Pick<Condominio, 'id' | 'quantidadeBlocos' | 'quantidadeAndares' | 'quantidadeUnidades'>
  ): Observable<void> {
    return this.http.post<void>(`${URL_API}/unidades/adicionar-em-massa`, {
      condominioId: condominio.id,
      quantidadeBlocos: condominio.quantidadeBlocos,
      quantidadeAndaresPorBloco: condominio.quantidadeAndares,
      quantidadeUnidadesPorAndar: condominio.quantidadeUnidades
    });
  }
}
