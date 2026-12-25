import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { COLUNAS_DE_PESSOA } from '@app/features/pessoas';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Morador } from './morador.model';
import { MoradoresApi } from './moradores-api';

@Component({
  selector: 'app-lista-de-moradores',
  template: `
    <app-titulo icone="people" titulo="Lista de Moradores" />

    <app-tabela [colunas]="colunas" [dados]="moradores">
      <a matButton="filled" routerLink="/moradores/novo">Novo Morador</a>

      <ng-template [appAcoesDaLinha]="colunas" let-morador>
        <app-botoes-da-linha [rota]="['/moradores', morador.id]" (excluir)="excluir(morador)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, RouterLink, Tabela, Titulo]
})
export class ListaDeMoradores {
  private readonly api = inject(MoradoresApi);

  protected readonly moradores = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Morador>[] = [
    ...COLUNAS_DE_PESSOA,
    { id: 'ramal', titulo: 'Ramal', valor: ({ ramal }) => ramal },
    { id: 'nomeCondominio', titulo: 'Condomínio', valor: ({ nomeCondominio }) => nomeCondominio },
    { id: 'descricaoUnidade', titulo: 'Unidade', valor: ({ descricaoUnidade }) => descricaoUnidade }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.moradores);

  protected excluir(morador: Morador): void {
    this.operacoes.excluir(`o morador ${morador.pessoa.nome}`, () => this.api.excluir(morador.id));
  }
}
