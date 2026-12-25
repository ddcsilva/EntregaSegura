import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { formatarCnpj, formatarTelefone } from '@app/shared/formatar';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Transportadora } from './transportadora.model';
import { TransportadorasApi } from './transportadoras-api';

@Component({
  selector: 'app-lista-de-transportadoras',
  template: `
    <app-titulo icone="local_shipping" titulo="Lista de Transportadoras" />

    <app-tabela [colunas]="colunas" [dados]="transportadoras">
      <a matButton="filled" routerLink="/transportadoras/novo">Nova Transportadora</a>

      <ng-template [appAcoesDaLinha]="colunas" let-transportadora>
        <app-botoes-da-linha [rota]="['/transportadoras', transportadora.id]" (excluir)="excluir(transportadora)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, RouterLink, Tabela, Titulo]
})
export class ListaDeTransportadoras {
  private readonly api = inject(TransportadorasApi);

  protected readonly transportadoras = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Transportadora>[] = [
    { id: 'nome', titulo: 'Nome', valor: ({ nome }) => nome },
    {
      id: 'telefone',
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone ?? '',
      texto: ({ telefone }) => formatarTelefone(telefone)
    },
    { id: 'cnpj', titulo: 'CNPJ', valor: ({ cnpj }) => cnpj ?? '', texto: ({ cnpj }) => formatarCnpj(cnpj) },
    { id: 'email', titulo: 'E-mail', valor: ({ email }) => email ?? '' }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.transportadoras);

  protected excluir(transportadora: Transportadora): void {
    this.operacoes.excluir(`a transportadora ${transportadora.nome}`, () => this.api.excluir(transportadora.id));
  }
}
