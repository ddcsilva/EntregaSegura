import { Component, computed, inject, effect } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { formatarCnpj, formatarTelefone } from '@app/shared/formatar';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Condominio } from './condominio.model';
import { CondominiosApi } from './condominios-api';

@Component({
  selector: 'app-lista-de-condominios',
  template: `
    <app-titulo titulo="Condomínios" [contagem]="total()">
      @if (podeCriarEExcluir) {
        <a acoes matButton="filled" routerLink="/condominios/novo">
          <mat-icon>add</mat-icon>
          Novo condomínio
        </a>
      }
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="condominios"
      vazioIcone="apartment"
      vazioTitulo="Nenhum condomínio cadastrado"
      vazioDescricao="Cadastre um condomínio para começar a gerenciar unidades, moradores e entregas."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      <ng-template [appCelulaDaColuna]="'nome'" let-cond>
        <span class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ cond.nome }}</span>
          <span class="es-celula-dupla__secundaria">{{ formatarCnpj(cond.cnpj) }}</span>
        </span>
      </ng-template>
    </app-tabela>
  `,
  imports: [CelulaDaColuna, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeCondominios {
  private readonly api = inject(CondominiosApi);
  private readonly sessao = inject(Sessao);

  protected readonly podeCriarEExcluir = this.sessao.possuiPerfil(Perfil.Administrador);
  protected readonly ehSindico = this.sessao.possuiPerfil(Perfil.Sindico);
  protected readonly condominios = this.api.obterTodos();

  protected readonly total = computed(() => (this.condominios.hasValue() ? this.condominios.value().length : null));
  protected readonly meuCondominio = computed(() =>
    this.condominios.hasValue() ? (this.condominios.value()[0] ?? null) : null
  );

  private readonly router = inject(Router);
  constructor() {
    effect(() => {
      const c = this.meuCondominio();
      if (this.ehSindico && c) void this.router.navigate(['/condominios', c.id, 'mapa'], { replaceUrl: true });
    });
  }
  protected readonly formatarTel = formatarTelefone;
  protected readonly formatarCnpj = formatarCnpj;

  protected readonly colunas: readonly Coluna<Condominio>[] = [
    { id: 'nome', titulo: 'Condomínio', valor: ({ nome }) => nome, noCartao: 'titulo' },
    {
      id: 'telefone',
      semQuebra: true,
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone,
      texto: ({ telefone }) => formatarTelefone(telefone)
    },
    { id: 'bairro', titulo: 'Bairro', valor: ({ bairro }) => bairro },
    { id: 'cidade', titulo: 'Cidade', valor: ({ cidade }) => cidade },
    { id: 'estado', titulo: 'Estado', valor: ({ estado }) => estado }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.condominios);

  protected readonly rotaDaLinha = ({ id }: Condominio) => `/condominios/${id}/mapa`;
  protected readonly opcoes = ({ id, nome }: Condominio): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/condominios/${id}` },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(nome, () => this.api.excluir(id))
    }
  ];
}
