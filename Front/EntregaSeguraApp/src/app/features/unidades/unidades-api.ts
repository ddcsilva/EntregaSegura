import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service } from '@angular/core';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { Unidade } from './unidade.model';

@Service()
export class UnidadesApi extends ApiDeCadastro<Unidade> {
  constructor() {
    super('unidades');
  }

  /** Consulta de novo a cada troca de condomínio. */
  public obterPorCondominio(condominioId: () => number | null): HttpResourceRef<Unidade[] | undefined> {
    return httpResource<Unidade[]>(() =>
      condominioId() === null ? undefined : `${this.url}/por-condominio/${condominioId()}`
    );
  }
}
