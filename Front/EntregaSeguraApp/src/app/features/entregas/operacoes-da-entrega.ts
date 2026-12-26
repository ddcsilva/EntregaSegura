import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { filter, switchMap, tap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { DialogoRetirada } from './dialogo-retirada';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';

export interface OperacoesDaEntrega {
  notificar(entrega: Entrega): void;
  confirmarRetirada(entrega: Entrega): void;
  excluir(entrega: Entrega): void;
}

/**
 * O que a portaria faz com uma entrega, igual no início, na lista e nos detalhes: pergunta, executa, avisa e
 * recarrega a tela. Chame em um contexto de injeção, como o campo de um componente.
 */
export function criarOperacoesDaEntrega(tela: { reload(): boolean }): OperacoesDaEntrega {
  const api = inject(EntregasApi);
  const avisos = inject(Avisos);
  const dialog = inject(MatDialog);
  const { executar, excluir } = criarOperacoesDaLista(tela);

  return {
    notificar: entrega =>
      executar(
        {
          titulo: `Avisar ${entrega.nomeMorador}?`,
          mensagem: `O aviso vai para ${entrega.emailMorador}, com o código de retirada.`,
          acao: 'Enviar aviso'
        },
        () => api.notificar(entrega.id).pipe(tap({ error: () => tela.reload() })),
        'Notificação enviada para o morador com sucesso!'
      ),

    confirmarRetirada: entrega =>
      dialog
        .open<DialogoRetirada, Entrega, ConfirmarRetiradaDados>(DialogoRetirada, {
          data: entrega,
          width: '440px',
          maxWidth: '94vw'
        })
        .afterClosed()
        .pipe(
          filter(dados => dados !== undefined),
          switchMap(dados => api.confirmarRetirada(entrega.id, dados))
        )
        .subscribe({
          next: () => {
            avisos.sucesso('Retirada da entrega confirmada com sucesso!');
            tela.reload();
          },
          error: erro => avisos.erro(erro)
        }),

    excluir: entrega => excluir(`“${entrega.descricao}”, de ${entrega.nomeMorador}`, () => api.excluir(entrega.id))
  };
}
