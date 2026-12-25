import { Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Morador, MoradorResumo } from './morador.model';
import { ApiDePessoas } from '@app/features/pessoas';

@Service()
export class MoradoresApi extends ApiDePessoas<Morador> {
  constructor() {
    super('moradores');
  }

  /** Lista sem dados pessoais, para escolher o destinatário de uma entrega. */
  public obterResumo(): Observable<MoradorResumo[]> {
    return this.http.get<MoradorResumo[]>(`${this.url}/resumo`);
  }
}
