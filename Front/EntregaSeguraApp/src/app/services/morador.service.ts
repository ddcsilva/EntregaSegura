import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Morador, MoradorResumo } from '@app/models/morador.model';
import { CadastroDePessoaService } from './cadastro-de-pessoa.service';

@Injectable({ providedIn: 'root' })
export class MoradorService extends CadastroDePessoaService<Morador> {
  constructor() {
    super('moradores');
  }

  /** Lista sem dados pessoais, para escolher o destinatário de uma entrega. */
  public obterResumo(): Observable<MoradorResumo[]> {
    return this.http.get<MoradorResumo[]>(`${this.url}/resumo`);
  }
}
