import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, filter, map } from 'rxjs';
import { ConfirmacaoDialogComponent } from '../components/confirmacao-dialog/confirmacao-dialog.component';
import { InformacoesConfirmacaoDialog } from '../models/InformacoesConfirmacaoDialog.model';

@Service()
export class DialogosService {
  private readonly dialog = inject(MatDialog);


  /** Emite somente se a pessoa confirmar. */
  public confirmar(dados: InformacoesConfirmacaoDialog): Observable<void> {
    return this.dialog.open(ConfirmacaoDialogComponent, { data: dados, maxWidth: 600 }).afterClosed().pipe(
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
