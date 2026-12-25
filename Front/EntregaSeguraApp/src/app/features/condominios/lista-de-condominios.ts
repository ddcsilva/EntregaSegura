import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { formatarTelefone } from '@app/shared/formatar';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Condominio } from './condominio.model';
import { CondominiosApi } from './condominios-api';

@Component({
  selector: 'app-lista-de-condominios',
  template: `
    <app-titulo icone="apartment" titulo="Lista de Condomínios" />

    <app-tabela [colunas]="colunas" [dados]="condominios">
      @if (podeCriarEExcluir) {
        <a matButton="filled" routerLink="/condominios/novo">Novo Condomínio</a>
      }

      <ng-template [appAcoesDaLinha]="colunas" let-condominio>
        <app-botoes-da-linha
          [rota]="['/condominios', condominio.id]"
          [podeExcluir]="podeCriarEExcluir"
          (excluir)="excluir(condominio)"
        />
      </ng-template>
    </app-tabela>
  `,
  imports: [AcoesDaLinha, BotoesDaLinha, MatButton, RouterLink, Tabela, Titulo]
})
export class ListaDeCondominios {
  private readonly api = inject(CondominiosApi);

  /** O síndico só edita o próprio condomínio. */
  protected readonly podeCriarEExcluir = inject(Sessao).possuiPerfil(Perfil.Administrador);
  protected readonly condominios = this.api.obterTodos();
  protected readonly colunas: readonly Coluna<Condominio>[] = [
    { id: 'nome', titulo: 'Nome', valor: ({ nome }) => nome },
    {
      id: 'telefone',
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone,
      texto: ({ telefone }) => formatarTelefone(telefone)
    },
    { id: 'bairro', titulo: 'Bairro', valor: ({ bairro }) => bairro },
    { id: 'cidade', titulo: 'Cidade', valor: ({ cidade }) => cidade },
    { id: 'estado', titulo: 'Estado', valor: ({ estado }) => estado }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.condominios);

  protected excluir(condominio: Condominio): void {
    this.operacoes.excluir(`o condomínio ${condominio.nome}`, () => this.api.excluir(condominio.id));
  }
}
