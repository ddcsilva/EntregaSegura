import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { EntregasApi } from '@app/features/entregas';
import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { formatarCnpj, formatarTelefone } from '@app/shared/formatar';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Transportadora } from './transportadora.model';
import { TransportadorasApi } from './transportadoras-api';

@Component({
  selector: 'app-lista-de-transportadoras',
  template: `
    <app-titulo titulo="Transportadoras" [contagem]="total()">
      <a acoes matButton="filled" routerLink="/transportadoras/novo">
        <mat-icon>add</mat-icon>
        Nova transportadora
      </a>
    </app-titulo>

    @if (volumes.error()) {
      <p role="alert">
        Volume de entregas indisponível.
        <button type="button" matButton (click)="volumes.reload()">Tentar novamente</button>
      </p>
    }
    <app-tabela
      [colunas]="colunas"
      [dados]="transportadoras"
      vazioIcone="local_shipping"
      vazioTitulo="Nenhuma transportadora cadastrada"
      vazioDescricao="Cadastre as transportadoras que entregam encomendas na portaria."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      <ng-template [appCelulaDaColuna]="'nome'" let-t>
        <span class="es-identificacao">
          <app-avatar-usuario [nome]="t.nome" [style.background-color]="cores[t.id % cores.length]" />
          <span class="es-celula-dupla">
            <span class="es-celula-dupla__principal">{{ t.nome }}</span>
            @if (t.email) {
              <span class="es-celula-dupla__secundaria">{{ t.email }}</span>
            }
          </span></span
        >
      </ng-template>
      <ng-template [appCelulaDaColuna]="'volume'" let-t>
        @if (volumes.hasValue()) {
          @let total = volumes.value()[t.id] ?? 0;
          <span class="volume"
            >{{ total }} <span aria-hidden="true"><i [style.width.%]="(100 * total) / maior()"></i></span
          ></span>
        } @else {
          {{ volumes.error() ? '—' : '…' }}
        }
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .volume {
      display: inline-grid;
      grid-template-columns: 4ch 68px;
      text-align: right;
      align-items: center;
      gap: 8px;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
    .volume span {
      width: 68px;
      background: var(--es-bg-surface-hover);
      border-radius: 6px;
      overflow: hidden;
    }
    .volume i {
      height: 6px;
      display: block;
      background: var(--es-primary);
    }
  `,
  imports: [AvatarUsuario, CelulaDaColuna, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeTransportadoras {
  protected readonly cores = ['#bee6db', '#d3e2f5', '#f8ddb4', '#ded5f4', '#f7d2ce'];
  protected readonly volumes = inject(EntregasApi).volumes();
  protected readonly maior = computed(() =>
    this.volumes.hasValue() ? Math.max(1, ...Object.values(this.volumes.value())) : 1
  );
  private readonly api = inject(TransportadorasApi);

  protected readonly transportadoras = this.api.obterTodos();
  protected readonly total = computed(() =>
    this.transportadoras.hasValue() ? this.transportadoras.value().length : null
  );

  protected readonly colunas: readonly Coluna<Transportadora>[] = [
    {
      id: 'nome',
      titulo: 'Nome',
      valor: ({ nome }) => nome,
      texto: ({ nome, email }) => [nome, email].join(' '),
      noCartao: 'titulo'
    },
    {
      id: 'volume',
      titulo: 'Entregas',
      valor: ({ id }) => (this.volumes.hasValue() ? (this.volumes.value()[id] ?? 0) : -1)
    },
    {
      id: 'telefone',
      semQuebra: true,
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone ?? '',
      texto: ({ telefone }) => (telefone ? formatarTelefone(telefone) : '—')
    },
    {
      id: 'cnpj',
      titulo: 'CNPJ',
      valor: ({ cnpj }) => cnpj ?? '',
      texto: ({ cnpj }) => (cnpj ? formatarCnpj(cnpj) : '—')
    }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.transportadoras);

  protected readonly rotaDaLinha = ({ id }: Transportadora) => `/transportadoras/${id}`;
  protected readonly opcoes = ({ id, nome }: Transportadora): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/transportadoras/${id}` },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(nome, () => this.api.excluir(id))
    }
  ];
}
