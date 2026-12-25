import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Unidade } from '@app/models/unidade.model';
import { UnidadesEmMassa } from '@app/models/unidades-em-massa.model';
import { CrudService } from './crud.service';

@Injectable({ providedIn: 'root' })
export class UnidadeService extends CrudService<Unidade> {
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
