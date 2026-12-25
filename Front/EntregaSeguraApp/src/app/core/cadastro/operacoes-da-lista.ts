import { inject } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { DadosDaConfirmacao } from '@app/shared/confirmacao/dados-da-confirmacao';
import { Dialogos } from '@app/shared/confirmacao/dialogos';

export interface OperacoesDaLista {
  /** Pede confirmação, executa, avisa e recarrega a lista. */
  executar(pergunta: DadosDaConfirmacao, operacao: () => Observable<void>, sucesso: string): void;
  /** @param item Texto que identifica o registro, como "o morador Rita Rocha". */
  excluir(item: string, operacao: () => Observable<void>): void;
}

/** Chame em um contexto de injeção, como o campo de um componente. */
export function criarOperacoesDaLista(lista: { reload(): boolean }): OperacoesDaLista {
  const avisos = inject(Avisos);
  const dialogos = inject(Dialogos);

  const executar: OperacoesDaLista['executar'] = (pergunta, operacao, sucesso) => {
    dialogos
      .confirmar(pergunta)
      .pipe(switchMap(operacao))
      .subscribe({
        next: () => {
          avisos.sucesso(sucesso);
          lista.reload();
        },
        error: erro => avisos.erro(erro)
      });
  };

  return {
    executar,
    excluir: (item, operacao) =>
      executar(
        {
          titulo: 'Exclusão',
          mensagem: `Você tem certeza de que deseja excluir ${item}?`,
          informacaoAdicional: 'Esta operação não pode ser desfeita.',
          perigosa: true
        },
        operacao,
        'Registro excluído com sucesso!'
      )
  };
}
