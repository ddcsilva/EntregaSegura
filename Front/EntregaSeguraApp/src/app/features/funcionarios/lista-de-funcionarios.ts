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
import { NOME_DO_CARGO } from './cargo';
import { Funcionario } from './funcionario.model';
import { FuncionariosApi } from './funcionarios-api';

@Component({
  selector: 'app-lista-de-funcionarios',
  template: `
    <app-titulo icone="work" titulo="Lista de Funcionários" />

    <app-tabela [colunas]="colunas" [dados]="funcionarios">
      <a matButton="filled" routerLink="/funcionarios/novo">Novo Funcionário</a>

      <ng-template [appAcoesDaLinha]="colunas" let-funcionario>
        <app-botoes-da-linha [rota]="['/funcionarios', funcionario.id]" (excluir)="excluir(funcionario)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, RouterLink, Tabela, Titulo]
})
export class ListaDeFuncionarios {
  private readonly api = inject(FuncionariosApi);

  protected readonly funcionarios = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Funcionario>[] = [
    ...COLUNAS_DE_PESSOA,
    { id: 'cargo', titulo: 'Cargo', valor: ({ cargo }) => NOME_DO_CARGO[cargo] },
    { id: 'nomeCondominio', titulo: 'Condomínio', valor: ({ nomeCondominio }) => nomeCondominio }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.funcionarios);

  protected excluir(funcionario: Funcionario): void {
    this.operacoes.excluir(`o funcionário ${funcionario.pessoa.nome}`, () => this.api.excluir(funcionario.id));
  }
}
