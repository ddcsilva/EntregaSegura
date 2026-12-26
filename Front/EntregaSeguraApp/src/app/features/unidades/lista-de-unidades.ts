import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { Avisos } from '@app/core/avisos/avisos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Condominio, CondominiosApi } from '@app/features/condominios';
import { EnderecoDaUnidade } from '@app/shared/placa-da-unidade/endereco-da-unidade';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { FiltroDeCondominio } from '@app/shared/tabela/filtro-de-condominio';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';
import { DialogoUnidadesEmMassa } from './dialogo-unidades-em-massa';
import { Unidade } from './unidade.model';
import { UnidadesApi } from './unidades-api';

@Component({
  selector: 'app-lista-de-unidades',
  template: `
    <app-titulo titulo="Unidades" [contagem]="total()">
      @if (condominios().length > 0) {
        <button acoes matButton="outlined" type="button" (click)="abrirGeracaoEmMassa()">Gerar em massa</button>
      }
      <a acoes matButton="filled" routerLink="/unidades/novo">
        <mat-icon>add</mat-icon>
        Nova unidade
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas()"
      [dados]="unidades"
      [filtro]="doCondominio()"
      vazioIcone="home"
      vazioTitulo="Nenhuma unidade cadastrada"
      vazioDescricao="Cadastre unidades individualmente ou gere todas de uma vez."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      @if (condominios().length > 1) {
        <app-filtro-de-condominio
          filtros
          [condominios]="condominios()"
          [escolhido]="condominioId()"
          (escolhidoChange)="escolherCondominio($event)"
        />
      }

      <ng-template [appCelulaDaColuna]="'numero'" let-unidade let-cartao="cartao">
        @if (cartao) {
          <app-endereco-da-unidade [unidade]="unidade.descricaoUnidade" [emLinha]="true" />
        } @else {
          <span class="numero">{{ unidade.numero }}</span>
        }
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .numero {
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
  `,
  imports: [CelulaDaColuna, FiltroDeCondominio, MatButton, MatIcon, EnderecoDaUnidade, RouterLink, Tabela, Titulo]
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
    // No cartão, o endereço já traz o bloco e o andar
    { id: 'numero', titulo: 'Número', valor: ({ numero }) => numero, pesquisaExata: true, noCartao: 'titulo' },
    { id: 'bloco', titulo: 'Bloco', valor: ({ bloco }) => bloco, pesquisaExata: true, noCartao: 'oculto' },
    { id: 'andar', titulo: 'Andar', valor: ({ andar }) => andar, pesquisaExata: true, noCartao: 'oculto' },
    ...(this.condominios().length > 1
      ? [
          {
            id: 'nomeCondominio',
            titulo: 'Condomínio',
            valor: (u: Unidade) => u.nomeCondominio,
            noCartao: 'texto' as const
          }
        ]
      : []),
    {
      id: 'quantidadeMoradores',
      titulo: 'Ocupação',
      valor: ({ quantidadeMoradores }) => quantidadeMoradores,
      texto: ({ quantidadeMoradores }) =>
        quantidadeMoradores === 0 ? 'Vazia' : contar(quantidadeMoradores, 'morador', 'moradores'),
      noCartao: 'texto'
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

  protected readonly rotaDaLinha = ({ id }: Unidade) => `/unidades/${id}`;
  protected readonly opcoes = ({ id, descricaoUnidade, nomeCondominio }: Unidade): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/unidades/${id}` },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(`${descricaoUnidade}, de ${nomeCondominio}`, () => this.api.excluir(id))
    }
  ];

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
}
