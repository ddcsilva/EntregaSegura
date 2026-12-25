import { Component, computed, inject, signal } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { itensDe } from '@app/core/api/recursos';
import { Avisos } from '@app/core/avisos/avisos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { formatarData } from '@app/shared/formatar';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { DialogoRetirada } from './dialogo-retirada';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { BADGE_STATUS_ENTREGA, diasAguardando, StatusDaEntrega, textoTempoEspera } from './status-da-entrega';

type FiltroStatus = 'todas' | 'pendentes' | 'recebida' | 'notificada' | 'retirada';

@Component({
  selector: 'app-lista-de-entregas',
  template: `
    <app-titulo
      titulo="Entregas"
      [contagem]="totalVisivel()"
      [subtitulo]="
        ehMorador ? 'Acompanhe as encomendas da sua unidade.' : 'Controle de recebimentos, avisos e retiradas.'
      "
    >
      @if (podeCriar) {
        <a acoes matButton="filled" routerLink="/entregas/novo">
          <mat-icon>add</mat-icon>
          Nova Entrega
        </a>
      }
    </app-titulo>

    <app-tabela
      [colunas]="colunas()"
      [dados]="entregas"
      [filtro]="filtroCombinado()"
      [linhaInativa]="estaRetirada"
      vazioIcone="inventory_2"
      vazioTitulo="Nenhuma entrega por aqui"
      [vazioDescricao]="
        podeCriar
          ? 'Registre a primeira encomenda recebida na portaria.'
          : 'Quando houver encomendas, elas aparecerão nesta lista.'
      "
      [vazioRota]="podeCriar ? '/entregas/novo' : null"
      vazioTextoAcao="Nova Entrega"
      [cliqueNaLinha]="true"
      (abrirLinha)="abrirDetalhes($event)"
    >
      <div filtros class="barra-filtros">
        <div class="es-filtros-grupo" role="group" aria-label="Filtrar por status">
          @for (opcao of opcoesStatus(); track opcao.id) {
            <button
              type="button"
              class="es-filtro-pill"
              [attr.aria-pressed]="statusFiltro() === opcao.id"
              (click)="escolherStatus(opcao.id)"
            >
              {{ opcao.rotulo }}
              <span class="es-filtro-pill__contagem">{{ opcao.quantidade }}</span>
            </button>
          }
        </div>

        @if (ehAdmin) {
          <mat-form-field class="select-condominio" subscriptSizing="dynamic">
            <mat-label>Condomínio</mat-label>
            <mat-select [value]="condominioId()" (selectionChange)="escolherCondominio($event.value)">
              <mat-option [value]="null">Todos</mat-option>
              @for (condominio of condominios(); track condominio.id) {
                <mat-option [value]="condominio.id">{{ condominio.nome }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        }
      </div>

      <ng-template [appCelulaDaColuna]="'descricao'" let-entrega>
        <div class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ entrega.descricao }}</span>
          <span class="es-celula-dupla__secundaria">{{ entrega.nomeTransportadora }}</span>
        </div>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'nomeMorador'" let-entrega>
        <div class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ entrega.nomeMorador }}</span>
          <span class="es-celula-dupla__secundaria">{{ entrega.descricaoUnidade }}</span>
        </div>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'dataRecebimento'" let-entrega>
        <div class="celula-data">
          <span class="es-tabular">{{ formatar(entrega.dataRecebimento) }}</span>
          @if (entrega.status !== Status.Retirada && ehAtrasada(entrega)) {
            <app-badge-status [texto]="textoEspera(entrega.dataRecebimento)" tom="alerta" icone="schedule" />
          }
        </div>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'status'" let-entrega>
        <app-badge-status
          [texto]="entrega.status"
          [tom]="badgeDe(entrega.status).tom"
          [icone]="badgeDe(entrega.status).icone"
        />
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas()" let-entrega>
        @if (ehMorador) {
          <a
            matIconButton
            class="botao-principal"
            [routerLink]="['/entregas', entrega.id]"
            aria-label="Ver detalhes"
            matTooltip="Ver detalhes"
            (click)="$event.stopPropagation()"
          >
            <mat-icon>visibility</mat-icon>
          </a>
        } @else {
          @if (entrega.status !== Status.Retirada) {
            <button
              matIconButton
              type="button"
              class="botao-sucesso"
              aria-label="Confirmar retirada"
              matTooltip="Confirmar retirada"
              (click)="$event.stopPropagation(); confirmarRetirada(entrega)"
            >
              <mat-icon>task_alt</mat-icon>
            </button>
            <button
              matIconButton
              type="button"
              [attr.aria-label]="entrega.status === Status.Notificada ? 'Reenviar notificação' : 'Notificar morador'"
              [matTooltip]="entrega.status === Status.Notificada ? 'Reenviar notificação' : 'Notificar morador'"
              (click)="$event.stopPropagation(); notificar(entrega)"
            >
              <mat-icon>email</mat-icon>
            </button>
          }

          <app-botoes-da-linha
            [rota]="
              entrega.status === Status.Retirada ? ['/entregas', entrega.id] : ['/entregas', entrega.id, 'editar']
            "
            [somenteLeitura]="entrega.status === Status.Retirada"
            [podeExcluir]="entrega.status === Status.Recebida"
            (excluir)="excluir(entrega)"
          />
        }
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .barra-filtros {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .select-condominio {
      min-width: 210px;
    }

    .celula-data {
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
    }
  `,
  imports: [
    AcoesDaLinha,
    BadgeStatus,
    BotoesDaLinha,
    CelulaDaColuna,
    MatButton,
    MatFormFieldModule,
    MatIcon,
    MatIconButton,
    MatSelectModule,
    MatTooltip,
    RouterLink,
    Tabela,
    Titulo
  ]
})
export class ListaDeEntregas {
  private readonly api = inject(EntregasApi);
  private readonly avisos = inject(Avisos);
  private readonly dialog = inject(MatDialog);
  private readonly estado = inject(EstadoDaLista);
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessao = inject(Sessao);

  protected readonly Status = StatusDaEntrega;
  protected readonly ehAdmin = this.sessao.possuiPerfil(Perfil.Administrador);
  protected readonly ehMorador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly podeCriar = this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario);

  protected readonly entregas = this.api.obterTodos();
  private readonly consultaCondominios = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;
  protected readonly condominios = computed(() => (this.consultaCondominios ? itensDe(this.consultaCondominios) : []));

  protected readonly statusFiltro = signal<FiltroStatus>(lerStatus(this.rota.snapshot.queryParamMap.get('status')));
  protected readonly condominioId = signal(Number(this.rota.snapshot.queryParamMap.get('condominio')) || null);

  protected readonly colunas = computed<readonly Coluna<Entrega>[]>(() => [
    {
      id: 'descricao',
      titulo: 'Entrega',
      valor: ({ descricao, nomeTransportadora }) => `${descricao} ${nomeTransportadora}`,
      texto: ({ descricao }) => descricao,
      destaqueNoCard: true
    },
    {
      id: 'nomeMorador',
      titulo: 'Morador',
      valor: ({ nomeMorador, descricaoUnidade }) => `${nomeMorador} ${descricaoUnidade}`,
      texto: ({ nomeMorador }) => nomeMorador
    },
    ...(this.ehAdmin ? [{ id: 'nomeCondominio', titulo: 'Condomínio', valor: (e: Entrega) => e.nomeCondominio }] : []),
    {
      id: 'dataRecebimento',
      titulo: 'Recebimento',
      valor: ({ dataRecebimento }) => dataRecebimento,
      texto: ({ dataRecebimento }) => formatarData(dataRecebimento),
      numerica: true
    },
    { id: 'status', titulo: 'Status', valor: ({ status }) => status }
  ]);

  private readonly doCondominio = computed(() => {
    const id = this.condominioId();
    const lista = this.entregas.hasValue() ? this.entregas.value() : [];
    return id === null ? lista : lista.filter(e => e.condominioId === id);
  });

  protected readonly opcoesStatus = computed(() => {
    const lista = this.doCondominio();
    const recebidas = lista.filter(e => e.status === StatusDaEntrega.Recebida).length;
    const notificadas = lista.filter(e => e.status === StatusDaEntrega.Notificada).length;
    const retiradas = lista.filter(e => e.status === StatusDaEntrega.Retirada).length;

    return [
      { id: 'todas' as const, rotulo: 'Todas', quantidade: lista.length },
      { id: 'pendentes' as const, rotulo: 'Pendentes', quantidade: recebidas + notificadas },
      { id: 'recebida' as const, rotulo: 'Recebidas', quantidade: recebidas },
      { id: 'notificada' as const, rotulo: 'Notificadas', quantidade: notificadas },
      { id: 'retirada' as const, rotulo: 'Retiradas', quantidade: retiradas }
    ];
  });

  protected readonly filtroCombinado = computed(() => {
    const status = this.statusFiltro();
    const condId = this.condominioId();
    if (status === 'todas' && condId === null) return null;

    return (item: Entrega) => {
      if (condId !== null && item.condominioId !== condId) return false;
      if (status === 'pendentes') return item.status !== StatusDaEntrega.Retirada;
      if (status === 'recebida') return item.status === StatusDaEntrega.Recebida;
      if (status === 'notificada') return item.status === StatusDaEntrega.Notificada;
      if (status === 'retirada') return item.status === StatusDaEntrega.Retirada;
      return true;
    };
  });

  protected readonly totalVisivel = computed(() => {
    if (!this.entregas.hasValue()) return null;
    const filtro = this.filtroCombinado();
    const lista = this.entregas.value();
    return filtro ? lista.filter(filtro).length : lista.length;
  });

  protected readonly formatar = formatarData;
  protected readonly textoEspera = textoTempoEspera;
  protected readonly badgeDe = (status: StatusDaEntrega) => BADGE_STATUS_ENTREGA[status];
  protected readonly estaRetirada = (entrega: Entrega) => entrega.status === StatusDaEntrega.Retirada;
  protected readonly ehAtrasada = (entrega: Entrega) => diasAguardando(entrega.dataRecebimento) >= 3;

  private readonly operacoes = criarOperacoesDaLista(this.entregas);

  protected escolherStatus(status: FiltroStatus): void {
    this.statusFiltro.set(status);
    this.estado.guardar(this.rota, { status: status === 'todas' ? null : status, pagina: null });
  }

  protected escolherCondominio(id: number | null): void {
    this.condominioId.set(id);
    this.estado.guardar(this.rota, { condominio: id, pagina: null });
  }

  protected abrirDetalhes(entrega: Entrega): void {
    this.router.navigate(['/entregas', entrega.id]);
  }

  protected confirmarRetirada(entrega: Entrega): void {
    this.dialog
      .open<DialogoRetirada, Entrega, ConfirmarRetiradaDados>(DialogoRetirada, {
        data: entrega,
        width: '440px',
        maxWidth: '94vw'
      })
      .afterClosed()
      .pipe(
        filter((dados): dados is ConfirmarRetiradaDados => Boolean(dados)),
        switchMap(dados => this.api.confirmarRetirada(entrega.id, dados))
      )
      .subscribe({
        next: () => {
          this.entregas.reload();
          this.avisos.sucesso('Retirada da entrega confirmada com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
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

function lerStatus(valor: string | null): FiltroStatus {
  const validos: FiltroStatus[] = ['todas', 'pendentes', 'recebida', 'notificada', 'retirada'];
  return validos.find(s => s === valor) ?? 'todas';
}
