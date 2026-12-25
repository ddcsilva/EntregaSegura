import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, filter, map } from 'rxjs';
import { Confirmacao } from './confirmacao';
import { DadosDaConfirmacao } from './dados-da-confirmacao';

@Service()
export class Dialogos {
  private readonly dialog = inject(MatDialog);

  /** Emite somente se a pessoa confirmar. */
  public confirmar(dados: DadosDaConfirmacao): Observable<void> {
    return this.dialog
      .open(Confirmacao, { data: dados, maxWidth: 600 })
      .afterClosed()
      .pipe(
        filter(confirmou => confirmou === true),
        map(() => undefined)
      );
  }

  public confirmarExclusao(item: string): Observable<void> {
    return this.confirmar({
      titulo: 'Exclusão',
      mensagem: `Você tem certeza de que deseja excluir ${item}?`,
      informacaoAdicional: 'Esta operação não pode ser desfeita.'
    });
  }
}
