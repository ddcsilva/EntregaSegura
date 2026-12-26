import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { formatarCnpj, formatarTelefone } from '@app/shared/formatar';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Transportadora } from './transportadora.model';
import { TransportadorasApi } from './transportadoras-api';

@Component({
  selector: 'app-lista-de-transportadoras',
  template: `
    <app-titulo titulo="Transportadoras" [contagem]="total()">
      <a acoes matButton="filled" routerLink="/transportadoras/novo">
        <mat-icon>add</mat-icon>
        Nova transportadora
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="transportadoras"
      vazioIcone="local_shipping"
      vazioTitulo="Nenhuma transportadora cadastrada"
      vazioDescricao="Cadastre as transportadoras que entregam encomendas na portaria."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      <ng-template [appCelulaDaColuna]="'nome'" let-t>
        <span class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ t.nome }}</span>
          @if (t.email) {
            <span class="es-celula-dupla__secundaria">{{ t.email }}</span>
          }
        </span>
      </ng-template>
    </app-tabela>
  `,
  imports: [CelulaDaColuna, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeTransportadoras {
  private readonly api = inject(TransportadorasApi);

  protected readonly transportadoras = this.api.obterTodos();
  protected readonly total = computed(() =>
    this.transportadoras.hasValue() ? this.transportadoras.value().length : null
  );

  protected readonly colunas: readonly Coluna<Transportadora>[] = [
    {
      id: 'nome',
      titulo: 'Nome',
      valor: ({ nome }) => nome,
      texto: ({ nome, email }) => [nome, email].join(' '),
      noCartao: 'titulo'
    },
    {
      id: 'telefone',
      semQuebra: true,
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone ?? '',
      texto: ({ telefone }) => (telefone ? formatarTelefone(telefone) : '—')
    },
    {
      id: 'cnpj',
      titulo: 'CNPJ',
      valor: ({ cnpj }) => cnpj ?? '',
      texto: ({ cnpj }) => (cnpj ? formatarCnpj(cnpj) : '—')
    }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.transportadoras);

  protected readonly rotaDaLinha = ({ id }: Transportadora) => `/transportadoras/${id}`;
  protected readonly opcoes = ({ id, nome }: Transportadora): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/transportadoras/${id}` },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(nome, () => this.api.excluir(id))
    }
  ];
}
