import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { Avisos } from '@app/core/avisos/avisos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Condominio, CondominiosApi } from '@app/features/condominios';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { DialogoUnidadesEmMassa } from './dialogo-unidades-em-massa';
import { Unidade } from './unidade.model';
import { UnidadesApi } from './unidades-api';

@Component({
  selector: 'app-lista-de-unidades',
  template: `
    <app-titulo titulo="Unidades" [contagem]="total()" subtitulo="Blocos, andares, apartamentos e ocupação.">
      @if (condominios().length > 0) {
        <button acoes matButton="outlined" type="button" (click)="abrirGeracaoEmMassa()">
          <mat-icon>grid_view</mat-icon>
          Gerar em massa
        </button>
      }
      <a acoes matButton="filled" routerLink="/unidades/novo">
        <mat-icon>add</mat-icon>
        Nova Unidade
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas()"
      [dados]="unidades"
      [filtro]="doCondominio()"
      vazioIcone="home"
      vazioTitulo="Nenhuma unidade cadastrada"
      vazioDescricao="Cadastre unidades individualmente ou gere todas de uma vez."
      vazioRota="/unidades/novo"
      vazioTextoAcao="Nova Unidade"
    >
      @if (condominios().length > 1) {
        <mat-form-field filtros subscriptSizing="dynamic">
          <mat-label>Condomínio</mat-label>
          <mat-select [value]="condominioId()" (selectionChange)="escolherCondominio($event.value)">
            <mat-option [value]="null">Todos</mat-option>
            @for (condominio of condominios(); track condominio.id) {
              <mat-option [value]="condominio.id">{{ condominio.nome }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      }

      <ng-template [appCelulaDaColuna]="'quantidadeMoradores'" let-unidade>
        <app-badge-status
          [texto]="
            unidade.quantidadeMoradores === 0
              ? 'Vazia'
              : unidade.quantidadeMoradores === 1
                ? '1 morador'
                : unidade.quantidadeMoradores + ' moradores'
          "
          [tom]="unidade.quantidadeMoradores > 0 ? 'info' : 'neutro'"
          [icone]="unidade.quantidadeMoradores > 0 ? 'person' : 'home'"
        />
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas()" let-unidade>
        <app-botoes-da-linha [rota]="['/unidades', unidade.id]" (excluir)="excluir(unidade)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [
    AcoesDaLinha,
    BadgeStatus,
    BotoesDaLinha,
    CelulaDaColuna,
    MatButton,
    MatFormFieldModule,
    MatIcon,
    MatSelectModule,
    RouterLink,
    Tabela,
    Titulo
  ]
})
export class ListaDeUnidades {
  private readonly api = inject(UnidadesApi);
  private readonly condominiosApi = inject(CondominiosApi);
  private readonly avisos = inject(Avisos);
  private readonly dialog = inject(MatDialog);
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);

  protected readonly unidades = this.api.obterTodos();
  private readonly consultaDeCondominios = this.condominiosApi.obterTodos();
  protected readonly condominios = computed(() => itensDe(this.consultaDeCondominios));
  protected readonly condominioId = signal(Number(this.rota.snapshot.queryParamMap.get('condominio')) || null);

  protected readonly colunas = computed<readonly Coluna<Unidade>[]>(() => [
    { id: 'bloco', titulo: 'Bloco', valor: ({ bloco }) => bloco, pesquisaExata: true, numerica: true },
    { id: 'andar', titulo: 'Andar', valor: ({ andar }) => andar, pesquisaExata: true, numerica: true },
    { id: 'numero', titulo: 'Número', valor: ({ numero }) => numero, pesquisaExata: true, numerica: true },
    ...(this.condominios().length > 1
      ? [{ id: 'nomeCondominio', titulo: 'Nome do Condomínio', valor: (u: Unidade) => u.nomeCondominio }]
      : []),
    {
      id: 'quantidadeMoradores',
      titulo: 'Ocupação',
      valor: ({ quantidadeMoradores }) => quantidadeMoradores
    }
  ]);

  protected readonly doCondominio = computed(() => {
    const id = this.condominioId();
    return id === null ? null : (unidade: Unidade) => unidade.condominioId === id;
  });

  protected readonly total = computed(() => {
    if (!this.unidades.hasValue()) return null;
    const filtro = this.doCondominio();
    const lista = this.unidades.value();
    return filtro ? lista.filter(filtro).length : lista.length;
  });

  private readonly operacoes = criarOperacoesDaLista(this.unidades);

  constructor() {
    avisarFalhas(this.consultaDeCondominios);
  }

  protected escolherCondominio(id: number | null): void {
    this.condominioId.set(id);
    this.estado.guardar(this.rota, { condominio: id, pagina: null });
  }

  protected abrirGeracaoEmMassa(): void {
    this.dialog
      .open<DialogoUnidadesEmMassa, Condominio[], Condominio>(DialogoUnidadesEmMassa, {
        data: this.condominios(),
        width: '440px',
        maxWidth: '94vw'
      })
      .afterClosed()
      .pipe(
        filter((cond): cond is Condominio => Boolean(cond)),
        switchMap(cond => this.condominiosApi.criarUnidades(cond))
      )
      .subscribe({
        next: () => {
          this.unidades.reload();
          this.avisos.sucesso('Unidades criadas com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
  }

  protected excluir(unidade: Unidade): void {
    this.operacoes.excluir(`a ${unidade.descricaoUnidade} do condomínio ${unidade.nomeCondominio}`, () =>
      this.api.excluir(unidade.id)
    );
  }
}
