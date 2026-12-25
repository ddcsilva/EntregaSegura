import { Injectable } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged, map } from 'rxjs';

/** Conta as requisições em andamento, para que a primeira a terminar não esconda o aviso das outras. */
@Injectable({ providedIn: 'root' })
export class CarregamentoService {
  private readonly emAndamento = new BehaviorSubject(0);

  public readonly ativo$ = this.emAndamento.pipe(map(total => total > 0), distinctUntilChanged());

  public iniciar(): void {
    this.emAndamento.next(this.emAndamento.value + 1);
  }

  public concluir(): void {
    this.emAndamento.next(this.emAndamento.value - 1);
  }
}
