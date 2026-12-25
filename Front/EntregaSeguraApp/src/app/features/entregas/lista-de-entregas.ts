import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { formatarData } from '@app/shared/formatar';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { StatusDaEntrega } from './status-da-entrega';

@Component({
  selector: 'app-lista-de-entregas',
  template: `
    <app-titulo icone="inventory" titulo="Lista de Entregas" />

    <app-tabela [colunas]="colunas" [dados]="entregas">
      @if (podeCriar) {
        <a matButton="filled" routerLink="/entregas/novo">Nova Entrega</a>
      }

      @if (podeAlterar) {
        <ng-template [appAcoesDaLinha]="colunas" let-entrega>
          @if (entrega.status !== Status.Retirada) {
            <button
              matIconButton
              type="button"
              class="botao-sucesso"
              aria-label="Confirmar retirada"
              matTooltip="Confirmar retirada"
              (click)="confirmarRetirada(entrega)"
            >
              <mat-icon>check_circle</mat-icon>
            </button>
            <button
              matIconButton
              type="button"
              aria-label="Notificar morador"
              matTooltip="Notificar morador"
              (click)="notificar(entrega)"
            >
              <mat-icon>email</mat-icon>
            </button>
          }

          <app-botoes-da-linha
            [rota]="['/entregas', entrega.id]"
            [somenteLeitura]="entrega.status === Status.Retirada"
            [podeExcluir]="entrega.status === Status.Recebida"
            (excluir)="excluir(entrega)"
          />
        </ng-template>
      }
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, MatIcon, MatIconButton, MatTooltip, RouterLink, Tabela, Titulo]
})
export class ListaDeEntregas {
  private readonly api = inject(EntregasApi);
  private readonly sessao = inject(Sessao);

  protected readonly Status = StatusDaEntrega;

  /** Quem registra uma entrega é funcionário do condomínio; o administrador só acompanha. */
  protected readonly podeCriar = this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario);
  protected readonly podeAlterar = !this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly entregas = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Entrega>[] = [
    {
      id: 'dataRecebimento',
      titulo: 'Data de Recebimento',
      valor: ({ dataRecebimento }) => dataRecebimento,
      texto: ({ dataRecebimento }) => formatarData(dataRecebimento)
    },
    { id: 'nomeMorador', titulo: 'Morador', valor: ({ nomeMorador }) => nomeMorador },
    { id: 'descricaoUnidade', titulo: 'Unidade', valor: ({ descricaoUnidade }) => descricaoUnidade },
    { id: 'status', titulo: 'Status', valor: ({ status }) => status }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.entregas);

  protected confirmarRetirada(entrega: Entrega): void {
    this.operacoes.executar(
      {
        titulo: 'Confirmação de Retirada de Entrega',
        mensagem: `Tem certeza de que deseja confirmar a retirada da entrega pelo morador ${entrega.nomeMorador}?`,
        informacaoAdicional: `A entrega está endereçada para a ${entrega.descricaoUnidade}. Ao confirmar, o status será alterado para "Retirada" e não poderá ser revertido.`
      },
      () => this.api.confirmarRetirada(entrega.id),
      'Retirada da entrega confirmada com sucesso!'
    );
  }

  protected notificar(entrega: Entrega): void {
    this.operacoes.executar(
      {
        titulo: 'Confirmação de Envio de Notificação',
        mensagem: `Tem certeza de que deseja enviar uma notificação de entrega para o morador ${entrega.nomeMorador}?`,
        informacaoAdicional: `Será enviado um e-mail para ${entrega.emailMorador} informando que a entrega está disponível para retirada.`
      },
      () => this.api.notificar(entrega.id),
      'Notificação enviada para o morador com sucesso!'
    );
  }

  protected excluir(entrega: Entrega): void {
    this.operacoes.excluir(`a entrega "${entrega.descricao}" de ${entrega.nomeMorador}`, () =>
      this.api.excluir(entrega.id)
    );
  }
}
