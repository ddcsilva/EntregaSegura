import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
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
    <app-titulo
      titulo="Transportadoras"
      [contagem]="total()"
      subtitulo="Empresas responsáveis pelas entregas no condomínio."
    >
      <a acoes matButton="filled" routerLink="/transportadoras/novo">
        <mat-icon>add</mat-icon>
        Nova Transportadora
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="transportadoras"
      vazioIcone="local_shipping"
      vazioTitulo="Nenhuma transportadora cadastrada"
      vazioDescricao="Cadastre as transportadoras que entregam encomendas na portaria."
      vazioRota="/transportadoras/novo"
      vazioTextoAcao="Nova Transportadora"
    >
      <ng-template [appAcoesDaLinha]="colunas" let-transportadora>
        <app-botoes-da-linha [rota]="['/transportadoras', transportadora.id]" (excluir)="excluir(transportadora)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeTransportadoras {
  private readonly api = inject(TransportadorasApi);

  protected readonly transportadoras = this.api.obterTodos();
  protected readonly total = computed(() =>
    this.transportadoras.hasValue() ? this.transportadoras.value().length : null
  );

  protected readonly colunas: readonly Coluna<Transportadora>[] = [
    { id: 'nome', titulo: 'Nome', valor: ({ nome }) => nome, destaqueNoCard: true },
    {
      id: 'telefone',
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone ?? '',
      texto: ({ telefone }) => (telefone ? formatarTelefone(telefone) : '—'),
      numerica: true
    },
    {
      id: 'cnpj',
      titulo: 'CNPJ',
      valor: ({ cnpj }) => cnpj ?? '',
      texto: ({ cnpj }) => (cnpj ? formatarCnpj(cnpj) : '—'),
      numerica: true
    },
    { id: 'email', titulo: 'E-mail', valor: ({ email }) => email ?? '', texto: ({ email }) => email || '—' }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.transportadoras);

  protected excluir(transportadora: Transportadora): void {
    this.operacoes.excluir(`a transportadora ${transportadora.nome}`, () => this.api.excluir(transportadora.id));
  }
}
