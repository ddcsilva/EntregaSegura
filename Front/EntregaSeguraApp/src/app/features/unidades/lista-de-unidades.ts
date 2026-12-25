import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { CondominiosApi } from '@app/features/condominios';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Unidade } from './unidade.model';
import { UnidadesApi } from './unidades-api';

@Component({
  selector: 'app-lista-de-unidades',
  template: `
    <app-titulo icone="home" titulo="Lista de Unidades" />

    <app-tabela [colunas]="colunas" [dados]="unidades" [filtro]="doCondominio()">
      <mat-form-field filtros subscriptSizing="dynamic">
        <mat-label>Condomínio</mat-label>
        <mat-select [value]="condominioId()" (selectionChange)="escolherCondominio($event.value)">
          <mat-option [value]="null">Todos</mat-option>
          @for (condominio of condominios(); track condominio.id) {
            <mat-option [value]="condominio.id">{{ condominio.nome }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <a matButton="filled" routerLink="/unidades/novo">Nova Unidade</a>

      <ng-template [appAcoesDaLinha]="colunas" let-unidade>
        <app-botoes-da-linha [rota]="['/unidades', unidade.id]" (excluir)="excluir(unidade)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, MatFormFieldModule, MatSelectModule, RouterLink, Tabela, Titulo]
})
export class ListaDeUnidades {
  private readonly api = inject(UnidadesApi);
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);

  protected readonly unidades = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Unidade>[] = [
    { id: 'bloco', titulo: 'Bloco', valor: ({ bloco }) => bloco, pesquisaExata: true },
    { id: 'andar', titulo: 'Andar', valor: ({ andar }) => andar, pesquisaExata: true },
    { id: 'numero', titulo: 'Número', valor: ({ numero }) => numero, pesquisaExata: true },
    { id: 'nomeCondominio', titulo: 'Nome do Condomínio', valor: ({ nomeCondominio }) => nomeCondominio }
  ];

  private readonly consultaDeCondominios = inject(CondominiosApi).obterTodos();
  protected readonly condominios = computed(() => itensDe(this.consultaDeCondominios));
  protected readonly condominioId = signal(Number(this.rota.snapshot.queryParamMap.get('condominio')) || null);
  protected readonly doCondominio = computed(() => {
    const id = this.condominioId();
    return id === null ? null : (unidade: Unidade) => unidade.condominioId === id;
  });

  private readonly operacoes = criarOperacoesDaLista(this.unidades);

  constructor() {
    avisarFalhas(this.consultaDeCondominios);
  }

  protected escolherCondominio(id: number | null): void {
    this.condominioId.set(id);
    this.estado.guardar(this.rota, { condominio: id, pagina: null });
  }

  protected excluir(unidade: Unidade): void {
    this.operacoes.excluir(`a ${unidade.descricaoUnidade} do condomínio ${unidade.nomeCondominio}`, () =>
      this.api.excluir(unidade.id)
    );
  }
}
