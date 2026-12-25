import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, map, Observable } from 'rxjs';
import { Confirmacao } from './confirmacao';
import { DadosDaConfirmacao } from './dados-da-confirmacao';

@Service()
export class Dialogos {
  private readonly dialog = inject(MatDialog);

  /** Emite a resposta. Fechar sem escolher conta como não. */
  public perguntar(dados: DadosDaConfirmacao): Observable<boolean> {
    return this.dialog
      .open(Confirmacao, {
        data: dados,
        width: '440px',
        maxWidth: '94vw',
        autoFocus: dados.perigosa ? '.cancelar' : '.confirmar'
      })
      .afterClosed()
      .pipe(map(resposta => resposta === true));
  }

  /** Emite somente se a pessoa confirmar. */
  public confirmar(dados: DadosDaConfirmacao): Observable<void> {
    return this.perguntar(dados).pipe(
      filter(confirmou => confirmou),
      map(() => undefined)
    );
  }
}
