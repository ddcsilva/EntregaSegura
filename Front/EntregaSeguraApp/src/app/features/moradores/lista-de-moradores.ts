import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { COLUNAS_DE_PESSOA, criarReenvioDeAcesso } from '@app/features/pessoas';
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Morador } from './morador.model';
import { MoradoresApi } from './moradores-api';

@Component({
  selector: 'app-lista-de-moradores',
  template: `
    <app-titulo titulo="Moradores" [contagem]="total()">
      <a acoes matButton="filled" routerLink="/moradores/novo">
        <mat-icon>add</mat-icon>
        Novo morador
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="moradores"
      vazioIcone="people"
      vazioTitulo="Nenhum morador cadastrado"
      vazioDescricao="Cadastre os moradores para enviar avisos de entrega."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      <ng-template [appCelulaDaColuna]="'nome'" let-morador>
        <span class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ morador.pessoa.nome }}</span>
          <span class="es-celula-dupla__secundaria">{{ morador.pessoa.email }}</span>
        </span>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'descricaoUnidade'" let-morador let-cartao="cartao">
        <app-placa-da-unidade [unidade]="morador.descricaoUnidade" [formato]="cartao ? 'pilha' : 'linha'" />
      </ng-template>
    </app-tabela>
  `,
  imports: [CelulaDaColuna, MatButton, MatIcon, PlacaDaUnidade, RouterLink, Tabela, Titulo]
})
export class ListaDeMoradores {
  private readonly api = inject(MoradoresApi);
  private readonly reenviarAcesso = criarReenvioDeAcesso('moradores');
  private readonly ehAdmin = inject(Sessao).possuiPerfil(Perfil.Administrador);

  protected readonly moradores = this.api.obterTodos();
  protected readonly total = computed(() => (this.moradores.hasValue() ? this.moradores.value().length : null));

  protected readonly colunas: readonly Coluna<Morador>[] = [
    {
      id: 'descricaoUnidade',
      titulo: 'Unidade',
      valor: ({ descricaoUnidade }) => descricaoUnidade,
      noCartao: 'inicio'
    },
    ...COLUNAS_DE_PESSOA,
    { id: 'ramal', titulo: 'Ramal', valor: ({ ramal }) => ramal },
    ...(this.ehAdmin
      ? [
          {
            id: 'nomeCondominio',
            titulo: 'Condomínio',
            valor: (m: Morador) => m.nomeCondominio,
            noCartao: 'texto' as const
          }
        ]
      : [])
  ];

  private readonly operacoes = criarOperacoesDaLista(this.moradores);

  protected readonly rotaDaLinha = ({ id }: Morador) => `/moradores/${id}`;
  protected readonly opcoes = ({ id, pessoa: { nome } }: Morador): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/moradores/${id}` },
    { texto: 'Reenviar acesso', icone: 'key', executar: () => this.reenviarAcesso(id, nome) },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(nome, () => this.api.excluir(id))
    }
  ];
}
