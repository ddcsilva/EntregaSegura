import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  OnInit,
  ResourceRef,
  signal
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatPaginator, MatPaginatorIntl, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortHeader, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { AcoesDaLinha } from './acoes-da-linha';
import { Coluna, textoDaColuna } from './coluna';
import { EstadoDaLista } from './estado-da-lista';
import { criarPaginadorEmPortugues } from './paginador-em-portugues';
import { comparar, corresponde } from './pesquisa';

const TAMANHOS_DE_PAGINA = [5, 10, 20];

/** Lista com pesquisa, ordenação e paginação. O estado fica no endereço da página. */
@Component({
  selector: 'app-tabela',
  templateUrl: './tabela.html',
  styleUrl: './tabela.scss',
  providers: [{ provide: MatPaginatorIntl, useFactory: criarPaginadorEmPortugues }],
  imports: [MatButton, MatPaginator, MatSort, MatSortHeader, MatTableModule, NgTemplateOutlet]
})
export class Tabela<T extends { id: number }> implements OnInit {
  readonly colunas = input.required<readonly Coluna<T>[]>();
  readonly dados = input.required<ResourceRef<T[] | undefined>>();
  /** Restrição que se soma à pesquisa, como a escolha de um condomínio. */
  readonly filtro = input<((item: T) => boolean) | null>(null);

  protected readonly acoes = contentChild(AcoesDaLinha<T>);

  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  private readonly parametros = this.rota.snapshot.queryParamMap;

  protected readonly pesquisa = signal(this.parametros.get('pesquisa') ?? '');
  protected readonly ordem = signal<Sort>(lerOrdem(this.parametros.get('ordem')));
  protected readonly tamanhos = TAMANHOS_DE_PAGINA;
  protected readonly tamanho = signal(lerTamanho(this.parametros.get('itens')));
  /** Volta à primeira página quando o filtro muda. A primeira leitura vem do endereço. */
  private readonly paginaEscolhida = linkedSignal<unknown, number>({
    source: this.filtro,
    computation: (_, anterior) => (anterior ? 0 : lerPagina(this.parametros.get('pagina')))
  });

  protected readonly idsDasColunas = computed(() => [
    ...this.colunas().map(coluna => coluna.id),
    ...(this.acoes() ? ['acoes'] : [])
  ]);

  protected readonly encontrados = computed(() => {
    const dados = this.dados();
    const filtro = this.filtro();
    const itens = dados.hasValue() ? dados.value() : [];

    return itens.filter(item => (!filtro || filtro(item)) && corresponde(item, this.colunas(), this.pesquisa()));
  });

  private readonly ordenados = computed(() => {
    const { active, direction } = this.ordem();
    const coluna = this.colunas().find(({ id }) => id === active);
    if (!coluna || !direction) return this.encontrados();

    const sentido = direction === 'asc' ? 1 : -1;
    return [...this.encontrados()].sort((a, b) => sentido * comparar(coluna.valor(a), coluna.valor(b)));
  });

  /** A lista pode encolher, por exemplo depois de uma exclusão. */
  protected readonly pagina = computed(() => {
    const ultima = Math.max(0, Math.ceil(this.encontrados().length / this.tamanho()) - 1);
    return Math.min(this.paginaEscolhida(), ultima);
  });

  protected readonly visiveis = computed(() => {
    const inicio = this.pagina() * this.tamanho();
    return this.ordenados().slice(inicio, inicio + this.tamanho());
  });

  /** Vazio enquanto carrega, para não dizer que não há registros antes de saber. */
  protected readonly mensagem = computed(() =>
    this.dados().hasValue() ? 'Nenhum registro encontrado.' : this.dados().error() ? '' : 'Carregando…'
  );

  protected readonly texto = textoDaColuna;
  protected readonly identificar = (_: number, item: T) => item.id;

  ngOnInit(): void {
    this.estado.iniciar(this.rota);
  }

  protected pesquisar(texto: string): void {
    this.pesquisa.set(texto);
    this.paginaEscolhida.set(0);
    this.estado.guardar(this.rota, { pesquisa: texto || null, pagina: null });
  }

  protected ordenar(ordem: Sort): void {
    this.ordem.set(ordem);
    const sinal = ordem.direction === 'desc' ? '-' : '';
    this.estado.guardar(this.rota, { ordem: ordem.direction ? sinal + ordem.active : null });
  }

  protected paginar({ pageIndex, pageSize }: PageEvent): void {
    this.tamanho.set(pageSize);
    this.paginaEscolhida.set(pageIndex);
    this.estado.guardar(this.rota, {
      pagina: pageIndex > 0 ? pageIndex + 1 : null,
      itens: pageSize === TAMANHOS_DE_PAGINA[0] ? null : pageSize
    });
  }
}

// O endereço pode ser editado à mão, então um valor estranho vira o padrão

function lerPagina(texto: string | null): number {
  const pagina = Number(texto);
  return Number.isInteger(pagina) && pagina > 0 ? pagina - 1 : 0;
}

function lerTamanho(texto: string | null): number {
  return TAMANHOS_DE_PAGINA.find(tamanho => tamanho === Number(texto)) ?? TAMANHOS_DE_PAGINA[0];
}

function lerOrdem(texto: string | null): Sort {
  if (!texto) return { active: '', direction: '' };
  return texto.startsWith('-') ? { active: texto.slice(1), direction: 'desc' } : { active: texto, direction: 'asc' };
}
