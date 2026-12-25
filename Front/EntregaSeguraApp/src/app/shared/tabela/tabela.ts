import { BreakpointObserver } from '@angular/cdk/layout';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  linkedSignal,
  OnInit,
  output,
  ResourceRef,
  signal,
  TemplateRef
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, MatPaginatorIntl, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortHeader, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { AcoesDaLinha } from './acoes-da-linha';
import { CelulaDaColuna } from './celula-da-coluna';
import { Coluna, textoDaColuna } from './coluna';
import { EstadoDaLista } from './estado-da-lista';
import { criarPaginadorEmPortugues } from './paginador-em-portugues';
import { comparar, corresponde } from './pesquisa';

const TAMANHOS_DE_PAGINA = [10, 25, 50];

/** Lista responsiva (tabela no desktop, cards no mobile) com pesquisa, ordenação e paginação na URL. */
@Component({
  selector: 'app-tabela',
  templateUrl: './tabela.html',
  styleUrl: './tabela.scss',
  providers: [{ provide: MatPaginatorIntl, useFactory: criarPaginadorEmPortugues }],
  imports: [
    EsqueletoLista,
    EstadoVazio,
    MatButton,
    MatIcon,
    MatIconButton,
    MatPaginator,
    MatSort,
    MatSortHeader,
    MatTableModule,
    NgTemplateOutlet,
    RouterLink
  ]
})
export class Tabela<T extends { id: number }> implements OnInit {
  readonly colunas = input.required<readonly Coluna<T>[]>();
  readonly dados = input.required<ResourceRef<T[] | undefined>>();
  /** Restrição que se soma à pesquisa, como a escolha de um condomínio ou status. */
  readonly filtro = input<((item: T) => boolean) | null>(null);
  readonly linhaInativa = input<((item: T) => boolean) | null>(null);
  readonly vazioTitulo = input('Nenhum registro encontrado.');
  readonly vazioDescricao = input('');
  readonly vazioIcone = input('inbox');
  readonly vazioRota = input<string | null>(null);
  readonly vazioTextoAcao = input('');
  readonly placeholderPesquisa = input('Pesquisar');
  readonly cliqueNaLinha = input(false);
  readonly abrirLinha = output<T>();

  protected readonly acoes = contentChild(AcoesDaLinha<T>);
  private readonly celulas = contentChildren(CelulaDaColuna<T>);

  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  private readonly parametros = this.rota.snapshot.queryParamMap;

  protected readonly ehMobile = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 720px)')
      .pipe(map(({ matches }) => matches)),
    { requireSync: true }
  );

  protected readonly pesquisa = signal(this.parametros.get('pesquisa') ?? '');
  protected readonly ordem = signal<Sort>(lerOrdem(this.parametros.get('ordem')));
  protected readonly tamanhos = TAMANHOS_DE_PAGINA;
  protected readonly tamanho = signal(lerTamanho(this.parametros.get('itens')));
  private readonly paginaEscolhida = linkedSignal<unknown, number>({
    source: this.filtro,
    computation: (_, anterior) => (anterior ? 0 : lerPagina(this.parametros.get('pagina')))
  });

  protected readonly idsDasColunas = computed(() => [
    ...this.colunas().map(coluna => coluna.id),
    ...(this.acoes() ? ['acoes'] : [])
  ]);

  protected readonly colunaDestaque = computed(
    () => this.colunas().find(coluna => coluna.destaqueNoCard) ?? this.colunas()[0]
  );

  protected readonly colunasDoCard = computed(() => {
    const destaque = this.colunaDestaque()?.id;
    return this.colunas().filter(coluna => coluna.id !== destaque && !coluna.ocultarNoCard);
  });

  private readonly mapaDeTemplates = computed(() => {
    const mapa = new Map<string, TemplateRef<{ $implicit: T }>>();
    for (const celula of this.celulas()) mapa.set(celula.appCelulaDaColuna(), celula.template);
    return mapa;
  });

  protected readonly carregando = computed(() => !this.dados().hasValue() && !this.dados().error());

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

  protected readonly pagina = computed(() => {
    const ultima = Math.max(0, Math.ceil(this.encontrados().length / this.tamanho()) - 1);
    return Math.min(this.paginaEscolhida(), ultima);
  });

  protected readonly visiveis = computed(() => {
    const inicio = this.pagina() * this.tamanho();
    return this.ordenados().slice(inicio, inicio + this.tamanho());
  });

  protected readonly filtrando = computed(() => Boolean(this.pesquisa().trim() || this.filtro()));

  protected readonly texto = textoDaColuna;
  protected readonly identificar = (_: number, item: T) => item.id;

  ngOnInit(): void {
    this.estado.iniciar(this.rota);
  }

  protected templateDaColuna(id: string): TemplateRef<{ $implicit: T }> | null {
    return this.mapaDeTemplates().get(id) ?? null;
  }

  protected estaInativa(item: T): boolean {
    return this.linhaInativa()?.(item) ?? false;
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

  protected aoClicarNaLinha(item: T): void {
    if (this.cliqueNaLinha()) this.abrirLinha.emit(item);
  }
}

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
