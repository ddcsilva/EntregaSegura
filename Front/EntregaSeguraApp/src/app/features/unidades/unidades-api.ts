import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Unidade } from './unidade.model';
import { UnidadesEmMassa } from './unidades-em-massa.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

@Service()
export class UnidadesApi extends ApiDeCadastro<Unidade> {
  constructor() {
    super('unidades');
  }

  public obterPorCondominio(condominioId: number): Observable<Unidade[]> {
    return this.http.get<Unidade[]>(`${this.url}/por-condominio/${condominioId}`);
  }

  public adicionarEmMassa(unidades: UnidadesEmMassa): Observable<void> {
    return this.http.post<void>(`${this.url}/adicionar-em-massa`, unidades);
  }
}
