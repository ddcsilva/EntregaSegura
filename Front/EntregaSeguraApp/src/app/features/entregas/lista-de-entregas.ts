import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { itensDe } from '@app/core/api/recursos';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { formatarData } from '@app/shared/formatar';
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { FiltroDeCondominio } from '@app/shared/tabela/filtro-de-condominio';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { criarOperacoesDaEntrega } from './operacoes-da-entrega';
import { BADGE_STATUS_ENTREGA, StatusDaEntrega } from './status-da-entrega';
import { TempoDeEspera } from './tempo-de-espera';

const { Recebida, Notificada, Retirada } = StatusDaEntrega;

const FILTROS = [
  { id: 'todas', rotulo: 'Todas', status: [Recebida, Notificada, Retirada] },
  { id: 'pendentes', rotulo: 'Pendentes', status: [Recebida, Notificada] },
  { id: 'recebida', rotulo: 'Recebidas', status: [Recebida] },
  { id: 'notificada', rotulo: 'Notificadas', status: [Notificada] },
  { id: 'retirada', rotulo: 'Retiradas', status: [Retirada] }
];

@Component({
  selector: 'app-lista-de-entregas',
  template: `
    <app-titulo titulo="Entregas">
      @if (podeCriar) {
        <a acoes matButton="filled" class="es-acao-fixa" routerLink="/entregas/novo">
          <mat-icon>add</mat-icon>
          Nova entrega
        </a>
      }
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="entregas"
      [filtro]="filtro()"
      [linhaInativa]="estaRetirada"
      [rotaDaLinha]="rotaDaEntrega"
      [opcoesDaLinha]="ehMorador ? null : opcoes"
      [tabelaLarga]="true"
      vazioIcone="inventory_2"
      vazioTitulo="Nenhuma entrega por aqui"
      [vazioDescricao]="
        podeCriar
          ? 'Registre a primeira encomenda que chegar à portaria.'
          : 'As encomendas aparecem aqui quando chegam à portaria.'
      "
    >
      <div filtros class="es-filtros-grupo" role="group" aria-label="Filtrar por status">
        @for (opcao of filtros(); track opcao.id) {
          <button
            type="button"
            class="es-filtro-pill"
            [attr.aria-pressed]="status().id === opcao.id"
            (click)="escolherStatus(opcao)"
          >
            {{ opcao.rotulo }}
            <span class="es-filtro-pill__contagem">{{ opcao.quantidade }}</span>
          </button>
        }
      </div>

      @if (ehAdmin) {
        <app-filtro-de-condominio
          filtros
          [condominios]="condominios()"
          [escolhido]="condominioId()"
          (escolhidoChange)="escolherCondominio($event)"
        />
      }

      <ng-template [appCelulaDaColuna]="'unidade'" let-entrega let-cartao="cartao">
        <app-placa-da-unidade
          [unidade]="entrega.descricaoUnidade"
          [formato]="cartao ? 'pilha' : 'linha'"
          [retirada]="estaRetirada(entrega)"
        />
      </ng-template>

      <ng-template [appCelulaDaColuna]="'descricao'" let-entrega>
        <span class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ entrega.descricao }}</span>
          <span class="es-celula-dupla__secundaria">{{ entrega.nomeTransportadora }}</span>
        </span>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'nomeMorador'" let-entrega>
        <span class="es-celula-dupla">
          <span>{{ entrega.nomeMorador }}</span>
          @if (ehAdmin) {
            <span class="es-celula-dupla__secundaria">{{ entrega.nomeCondominio }}</span>
          }
        </span>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'dataRecebimento'" let-entrega let-cartao="cartao">
        <span class="es-celula-dupla recebimento">
          @if (!cartao || estaRetirada(entrega)) {
            <span>{{ formatar(entrega.dataRecebimento) }}</span>
          }
          @if (!estaRetirada(entrega)) {
            <app-tempo-de-espera [entrega]="entrega" />
          }
        </span>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'status'" let-entrega>
        <app-badge-status [texto]="entrega.status" [tom]="badgeDe(entrega).tom" [icone]="badgeDe(entrega).icone" />
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas" let-entrega>
        @if (ehMorador || estaRetirada(entrega)) {
          <a matButton class="ver-detalhes" [routerLink]="['/entregas', entrega.id]">Ver detalhes</a>
        } @else if (entrega.status === Status.Recebida) {
          <button matButton="outlined" type="button" (click)="operacoes.notificar(entrega)">Notificar morador</button>
        } @else {
          <button matButton="outlined" type="button" (click)="operacoes.confirmarRetirada(entrega)">
            Confirmar retirada
          </button>
        }
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .recebimento {
      align-items: flex-start;
    }

    @media (max-width: 720px) {
      .ver-detalhes {
        margin-left: -12px;
      }
    }
  `,
  imports: [
    AcoesDaLinha,
    BadgeStatus,
    CelulaDaColuna,
    FiltroDeCondominio,
    MatButton,
    MatIcon,
    PlacaDaUnidade,
    RouterLink,
    Tabela,
    TempoDeEspera,
    Titulo
  ]
})
export class ListaDeEntregas {
  private readonly estado = inject(EstadoDaLista);
  private readonly rota = inject(ActivatedRoute);
  private readonly sessao = inject(Sessao);

  protected readonly Status = StatusDaEntrega;
  protected readonly badgeDe = ({ status }: Entrega) => BADGE_STATUS_ENTREGA[status];
  protected readonly formatar = formatarData;
  protected readonly ehAdmin = this.sessao.possuiPerfil(Perfil.Administrador);
  protected readonly ehMorador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly podeCriar = this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario);

  protected readonly entregas = inject(EntregasApi).obterTodos();
  protected readonly operacoes = criarOperacoesDaEntrega(this.entregas);
  private readonly consultaCondominios = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;
  protected readonly condominios = computed(() => (this.consultaCondominios ? itensDe(this.consultaCondominios) : []));

  protected readonly status = signal(
    FILTROS.find(({ id }) => id === this.rota.snapshot.queryParamMap.get('status')) ?? FILTROS[0]
  );
  protected readonly condominioId = signal(Number(this.rota.snapshot.queryParamMap.get('condominio')) || null);

  protected readonly colunas: readonly Coluna<Entrega>[] = [
    {
      id: 'unidade',
      titulo: 'Unidade',
      valor: ({ descricaoUnidade }) => descricaoUnidade,
      noCartao: 'inicio'
    },
    {
      id: 'descricao',
      titulo: 'Entrega',
      valor: ({ descricao, nomeTransportadora }) => `${descricao} ${nomeTransportadora}`,
      noCartao: 'titulo'
    },
    {
      id: 'nomeMorador',
      titulo: 'Morador',
      valor: ({ nomeMorador, nomeCondominio }) => (this.ehAdmin ? `${nomeMorador} ${nomeCondominio}` : nomeMorador),
      noCartao: 'texto'
    },
    {
      id: 'dataRecebimento',
      titulo: 'Recebimento',
      valor: ({ dataRecebimento }) => dataRecebimento,
      texto: ({ dataRecebimento }) => formatarData(dataRecebimento),
      noCartao: 'texto'
    },
    { id: 'status', titulo: 'Status', valor: ({ status }) => status, noCartao: 'texto' }
  ];

  protected readonly filtros = computed(() => {
    const condominio = this.condominioId();
    const entregas = itensDe(this.entregas).filter(e => condominio === null || e.condominioId === condominio);

    return FILTROS.map(filtro => ({
      ...filtro,
      quantidade: entregas.filter(({ status }) => filtro.status.includes(status)).length
    }));
  });

  protected readonly filtro = computed(() => {
    const { id, status } = this.status();
    const condominio = this.condominioId();
    if (id === 'todas' && condominio === null) return null;

    return (entrega: Entrega) =>
      status.includes(entrega.status) && (condominio === null || entrega.condominioId === condominio);
  });

  protected readonly estaRetirada = (entrega: Entrega) => entrega.status === Retirada;
  protected readonly rotaDaEntrega = (entrega: Entrega) => `/entregas/${entrega.id}`;

  /** O próximo passo fica no botão da linha; aqui, o resto. */
  protected readonly opcoes = (entrega: Entrega): OpcaoDaLinha[] => {
    if (this.estaRetirada(entrega)) return [];

    const editar = { texto: 'Editar', icone: 'edit', rota: `/entregas/${entrega.id}/editar` };
    if (entrega.status === Notificada) {
      return [
        { texto: 'Reenviar aviso', icone: 'forward_to_inbox', executar: () => this.operacoes.notificar(entrega) },
        editar
      ];
    }

    return [
      { texto: 'Confirmar retirada', icone: 'task_alt', executar: () => this.operacoes.confirmarRetirada(entrega) },
      editar,
      { texto: 'Excluir', icone: 'delete', perigosa: true, executar: () => this.operacoes.excluir(entrega) }
    ];
  };

  protected escolherStatus(filtro: (typeof FILTROS)[number]): void {
    this.status.set(filtro);
    this.estado.guardar(this.rota, { status: filtro.id === 'todas' ? null : filtro.id, pagina: null });
  }

  protected escolherCondominio(id: number | null): void {
    this.condominioId.set(id);
    this.estado.guardar(this.rota, { condominio: id, pagina: null });
  }
}
