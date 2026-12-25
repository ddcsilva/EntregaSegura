import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';

export type CadastroComAcesso = 'moradores' | 'funcionarios';

@Service()
export class AcessoApi {
  private readonly http = inject(HttpClient);

  /** Gera uma nova senha provisória e a envia por e-mail. */
  public reenviar(cadastro: CadastroComAcesso, id: number): Observable<void> {
    return this.http.post<void>(`${URL_API}/${cadastro}/${id}/reenviar-acesso`, null);
  }
}
