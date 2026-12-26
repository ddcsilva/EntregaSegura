import { httpResource, HttpResourceRef } from '@angular/common/http';
import { Service } from '@angular/core';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';
import { Morador, MoradorResumo } from './morador.model';

@Service()
export class MoradoresApi extends ApiDeCadastro<Morador> {
  constructor() {
    super('moradores');
  }

  /** Lista sem dados pessoais, para escolher o destinatário de uma entrega. */
  public obterResumo(portaria: () => number | null | undefined): HttpResourceRef<MoradorResumo[] | undefined> {
    return httpResource<MoradorResumo[]>(() => {
      const id = portaria();
      // Em edição, aguarde a entrega antes de consultar a portaria de origem.
      if (id === undefined) return undefined;
      return `${this.url}/resumo` + (id === null ? '' : `?condominioId=${id}`);
    });
  }
}
