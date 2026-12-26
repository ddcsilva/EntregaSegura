import { Embalagem } from './embalagem';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { itensDe } from '@app/core/api/recursos';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { formatarData } from '@app/shared/formatar';
import { EnderecoDaUnidade } from '@app/shared/placa-da-unidade/endereco-da-unidade';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { FiltroDeCondominio } from '@app/shared/tabela/filtro-de-condominio';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela, lerPagina, lerTamanho } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { criarOperacoesDaEntrega } from './operacoes-da-entrega';
import { BADGE_STATUS_ENTREGA, StatusDaEntrega } from './status-da-entrega';
import { TempoDeEspera } from './tempo-de-espera';

const { Notificada, Retirada } = StatusDaEntrega;

const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'pendentes', rotulo: 'Pendentes' },
  { id: 'atrasadas', rotulo: 'Atrasadas' },
  { id: 'recebida', rotulo: 'Recebidas' },
  { id: 'notificada', rotulo: 'Notificadas' },
  { id: 'retirada', rotulo: 'Retiradas' }
];
const MORADOR = [
  { id: 'pendentes', rotulo: 'Para retirar' },
  { id: 'autorizacoes', rotulo: 'Autorizações' },
  { id: 'retirada', rotulo: 'Histórico' }
];

@Component({
  selector: 'app-lista-de-entregas',
  template: `
    <app-titulo titulo="Entregas">
      @if (podeCriar) {
        <a acoes matButton="filled" routerLink="/entregas/novo">
          <mat-icon>add</mat-icon>
          Nova entrega
        </a>
      }
    </app-titulo>

    @if (consultaCondominios?.error()) {
      <p role="alert">
        Filtro de condomínio indisponível.
        <button matButton (click)="consultaCondominios?.reload()">Tentar novamente</button>
      </p>
    }
    @if (ehMorador && status().id === 'autorizacoes') {
      <p class="ajuda">
        Autorizações ativas para você e para quem você convidou. Abra uma encomenda para consultar o código ou gerenciar
        os convites.
      </p>
    }
    <app-tabela
      [colunas]="colunas"
      [dados]="entregas"
      [escopo]="escopo()"
      [linhaInativa]="estaRetirada"
      [rotaDaLinha]="rotaDaEntrega"
      [opcoesDaLinha]="ehMorador ? null : opcoes"
      [tabelaLarga]="!ehMorador"
      vazioIcone="inventory_2"
      [vazioTitulo]="
        !ehMorador
          ? 'Nenhuma entrega por aqui'
          : status().id === 'autorizacoes'
            ? 'Nenhuma autorização ativa'
            : status().id === 'retirada'
              ? 'Nenhuma retirada registrada'
              : 'Nenhuma encomenda para retirar'
      "
      [escopoVazio]="ehMorador"
      [vazioDescricao]="
        ehMorador && status().id === 'autorizacoes'
          ? 'As autorizações que você enviar ou receber aparecerão aqui.'
          : podeCriar
            ? 'Registre a primeira encomenda que chegar à portaria.'
            : 'As encomendas aparecem aqui quando chegam à portaria.'
      "
    >
      @if (bloco() !== null) {
        <button filtros matButton="outlined" (click)="limparBloco()">
          {{ bloco() ? 'Bloco ' + bloco() : 'Sem unidade' }} ×
        </button>
      }
      <div filtros class="es-filtros-grupo" [class.pessoal]="ehMorador" role="group" aria-label="Filtrar por status">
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
        @if (entrega.autorizada) {
          Autorização
        } @else {
          <app-endereco-da-unidade [unidade]="entrega.descricaoUnidade" [emLinha]="cartao" />
        }
      </ng-template>

      <ng-template [appCelulaDaColuna]="'descricao'" let-entrega>
        <span class="es-identificacao"
          ><app-embalagem [descricao]="entrega.descricao" /><span class="es-celula-dupla">
            <span class="es-celula-dupla__principal">{{ entrega.descricao }}</span>
            <span class="es-celula-dupla__secundaria">{{ entrega.nomeTransportadora }}</span>
          </span></span
        >
      </ng-template>

      <ng-template [appCelulaDaColuna]="'nomeCondominio'" let-entrega>
        <span class="es-celula-dupla"
          >{{ entrega.nomeCondominio }}
          @if (entrega.autorizada) {
            <span class="es-celula-dupla__secundaria">Autorização recebida · Leve documento com foto</span>
          } @else if (status().id === 'autorizacoes') {
            @for (a of entrega.autorizacoes; track a.id) {
              <span class="es-celula-dupla__secundaria">Autorizou {{ a.nome }}</span>
            }
          }
          @if (entrega.dataRetirada) {
            <span class="es-celula-dupla__secundaria"
              >Retirada em {{ entrega.dataRetirada | date: 'dd/MM/yyyy HH:mm' }}</span
            >
          }
        </span>
      </ng-template>
      <ng-template [appCelulaDaColuna]="'nomeMorador'" let-entrega>
        <span class="es-celula-dupla">
          <span>{{ entrega.nomeMorador }}</span>
          @if (ehAdmin || ehMorador) {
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
        <span class="es-celula-dupla">
          <app-badge-status [texto]="entrega.status" [tom]="badgeDe(entrega).tom" [icone]="badgeDe(entrega).icone" />
          @if (resumoAviso(entrega); as resumo) {
            <span class="es-celula-dupla__secundaria" [class.falha]="entrega.ultimoAviso?.enviado === false">{{
              resumo
            }}</span>
          }
        </span>
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas" let-entrega>
        @if (ehMorador || !entrega.condominioId || estaRetirada(entrega)) {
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
    :host {
      display: block;
      container-type: inline-size;
    }

    .es-filtro-pill {
      padding-inline: 7px;
    }

    @container (max-width: 1230px) {
      .es-filtros-grupo:has(+ app-filtro-de-condominio) {
        flex-basis: 100%;
      }
    }

    @container (max-width: 990px) {
      .es-filtros-grupo {
        display: flex;
        flex-basis: 100%;
      }

      .es-filtro-pill {
        flex: 1 1 110px;
        justify-content: center;
      }
    }

    .pessoal {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }
    .pessoal button {
      justify-content: center;
    }
    @container (max-width:460px) {
      .pessoal {
        width: 100%;
        grid-template-columns: 1fr 1.2fr 1fr;
        gap: 2px;
      }
      .pessoal button {
        padding: 6px 0;
        font-size: 0.75rem;
        flex-direction: column;
        gap: 2px;
      }
    }
    .falha {
      font-size: var(--es-texto-sm);
      color: var(--es-danger);
    }

    .ajuda {
      font-size: 0.875rem;
      color: var(--es-text-muted);
      margin-bottom: 16px;
    }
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
    Embalagem,
    DatePipe,
    AcoesDaLinha,
    BadgeStatus,
    CelulaDaColuna,
    FiltroDeCondominio,
    MatButton,
    MatIcon,
    EnderecoDaUnidade,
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

  private readonly query = toSignal(this.rota.queryParamMap, { requireSync: true });
  private readonly opcoesFiltro = this.ehMorador ? MORADOR : FILTROS;
  protected readonly entregas = inject(EntregasApi).pagina(() => {
    const q = this.query();
    const params: Record<string, string | number> = {
      status: this.status().id,
      pagina: lerPagina(q.get('pagina')) + 1,
      itens: lerTamanho(q.get('itens'))
    };
    for (const k of ['condominio', 'bloco', 'pesquisa', 'ordem']) {
      const v = q.get(k);
      if (v && (!this.ehMorador || k === 'pesquisa' || k === 'ordem')) params[k] = v;
    }
    return params;
  });
  protected readonly operacoes = criarOperacoesDaEntrega(this.entregas);
  protected readonly consultaCondominios = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;
  protected readonly condominios = computed(() => (this.consultaCondominios ? itensDe(this.consultaCondominios) : []));

  protected readonly status = computed(
    () => this.opcoesFiltro.find(({ id }) => id === this.query().get('status')) ?? this.opcoesFiltro[0]
  );
  protected readonly bloco = computed(() => (this.query().has('bloco') ? Number(this.query().get('bloco')) : null));
  protected limparBloco(): void {
    this.estado.guardar(this.rota, { bloco: null, pagina: null });
  }
  protected readonly condominioId = computed(() => Number(this.query().get('condominio')) || null);

  private readonly todasColunas: readonly Coluna<Entrega>[] = [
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
    {
      id: 'status',
      titulo: 'Status',
      valor: ({ status }) => status,
      texto: entrega => [entrega.status, this.resumoAviso(entrega)].join(' '),
      semQuebra: true,
      noCartao: 'texto'
    }
  ];

  protected readonly colunas: readonly Coluna<Entrega>[] = this.ehMorador
    ? [
        this.todasColunas[1],
        { id: 'nomeCondominio', titulo: 'Portaria', valor: e => e.nomeCondominio, noCartao: 'texto' },
        this.todasColunas[3]
      ]
    : this.todasColunas;

  protected resumoAviso(entrega: Entrega): string {
    const aviso = entrega.ultimoAviso;
    if (this.ehMorador || this.estaRetirada(entrega) || !aviso) return '';
    if (aviso.enviado === false) return 'Falha no envio';
    if (aviso.enviado === null) return 'Sem confirmação';
    return aviso.tipo === 'Lembrete' ? 'Lembrete enviado' : '';
  }

  protected readonly filtros = computed(() => {
    const totais = this.entregas.hasValue() ? this.entregas.value().totais : null;
    return this.opcoesFiltro.map(filtro => ({ ...filtro, quantidade: totais?.[filtro.id] ?? '–' }));
  });

  protected readonly escopo = computed(() => {
    const id = this.status().id,
      bloco = this.bloco(),
      condominio = this.condominioId();
    return id === 'todas' && bloco === null && condominio === null ? '' : [id, bloco, condominio].join('/');
  });
  protected readonly estaRetirada = (entrega: Entrega) => entrega.status === Retirada;
  protected readonly rotaDaEntrega = (entrega: Entrega) => `/entregas/${entrega.id}`;

  /** O próximo passo fica no botão da linha; aqui, o resto. */
  protected readonly opcoes = (entrega: Entrega): OpcaoDaLinha[] => {
    if (!entrega.condominioId || this.estaRetirada(entrega)) return [];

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
    this.estado.guardar(this.rota, { status: filtro.id === 'todas' ? null : filtro.id, pagina: null });
  }

  protected escolherCondominio(id: number | null): void {
    this.estado.guardar(this.rota, { condominio: id, pagina: null, bloco: null });
  }
}
