import { inject } from '@angular/core';
import { switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { AcessoApi, CadastroComAcesso } from './acesso-api';

/** Pergunta e envia uma nova senha provisória. Chame em um contexto de injeção, como o campo de um componente. */
export function criarReenvioDeAcesso(cadastro: CadastroComAcesso): (id: number, nome: string) => void {
  const api = inject(AcessoApi);
  const avisos = inject(Avisos);
  const dialogos = inject(Dialogos);

  return (id, nome) =>
    dialogos
      .confirmar({
        titulo: `Enviar uma nova senha provisória para ${nome}?`,
        mensagem: 'A senha atual deixa de funcionar e as sessões abertas são encerradas.',
        acao: 'Reenviar acesso'
      })
      .pipe(switchMap(() => api.reenviar(cadastro, id)))
      .subscribe({
        next: () => avisos.sucesso('Os dados de acesso foram enviados por e-mail.'),
        error: erro => avisos.erro(erro)
      });
}
