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
  Resource,
  signal,
  TemplateRef
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorIntl, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortHeader, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { AcoesDaLinha } from './acoes-da-linha';
import { CelulaDaColuna } from './celula-da-coluna';
import { Coluna, textoDaColuna } from './coluna';
import { EstadoDaLista } from './estado-da-lista';
import { OpcaoDaLinha } from './opcao-da-linha';
import { criarPaginadorEmPortugues } from './paginador-em-portugues';
import { comparar, corresponde } from './pesquisa';

const TAMANHOS_DE_PAGINA = [10, 25, 50];

const CELULAR = '(max-width: 720px)';
const TELA_MEDIA = '(max-width: 1240px)';

/** Lista com pesquisa, ordenação e paginação guardadas no endereço. Em telas pequenas, cada linha vira um cartão. */
@Component({
  selector: 'app-tabela',
  templateUrl: './tabela.html',
  styleUrls: ['./tabela.scss', './cartoes.scss'],
  providers: [{ provide: MatPaginatorIntl, useFactory: criarPaginadorEmPortugues }],
  imports: [
    EsqueletoLista,
    EstadoVazio,
    MatButton,
    MatIcon,
    MatIconButton,
    MatMenuModule,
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
  readonly dados = input.required<Resource<T[] | { itens: T[]; total: number } | undefined> & { reload(): boolean }>();
  /** Restrição que se soma à pesquisa, como a escolha de um condomínio ou status. */
  readonly galeria = input<TemplateRef<{ $implicit: T }> | null>(null);
  readonly abrirFicha = input<((item: T) => void) | null>(null);
  readonly filtro = input<((item: T) => boolean) | null>(null);
  readonly escopo = input('');
  readonly escopoVazio = input(false);
  readonly ordemPadrao = input<((a: T, b: T) => number) | null>(null);
  readonly linhaInativa = input<((item: T) => boolean) | null>(null);
  /** Página do registro. O nome vira um link, e clicar em qualquer ponto da linha também a abre. */
  readonly rotaDaLinha = input<((item: T) => string | null) | null>(null);
  /** O que fica no menu "Mais ações". Sem opções, o menu não aparece. */
  readonly opcoesDaLinha = input<((item: T) => OpcaoDaLinha[]) | null>(null);
  readonly vazioTitulo = input('Nenhum registro encontrado.');
  readonly vazioDescricao = input('');
  /** Listas com botões na linha precisam de mais espaço e viram cartões também em telas médias. */
  readonly tabelaLarga = input(false);
  readonly vazioIcone = input('inbox');

  protected readonly acoes = contentChild(AcoesDaLinha<T>);
  private readonly celulas = contentChildren(CelulaDaColuna<T>);

  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly estado = inject(EstadoDaLista);
  private readonly parametros = this.rota.snapshot.queryParamMap;

  private readonly larguras = toSignal(inject(BreakpointObserver).observe([CELULAR, TELA_MEDIA]), {
    requireSync: true
  });
  /** Linhas viram cartões, porque a tabela não caberia sem espremer o texto ou esconder os botões. */
  protected readonly emCartoes = computed(() => {
    const { breakpoints } = this.larguras();
    return breakpoints[CELULAR] || (this.tabelaLarga() && breakpoints[TELA_MEDIA]);
  });

  protected readonly pesquisa = signal(this.parametros.get('pesquisa') ?? '');
  protected readonly ordem = signal<Sort>(lerOrdem(this.parametros.get('ordem')));
  protected readonly tamanhos = TAMANHOS_DE_PAGINA;
  protected readonly tamanho = signal(lerTamanho(this.parametros.get('itens')));
  private readonly paginaEscolhida = linkedSignal<unknown, number>({
    source: () => [this.filtro(), this.escopo()],
    computation: (_, anterior) => (anterior ? 0 : lerPagina(this.parametros.get('pagina')))
  });

  protected readonly idsDasColunas = computed(() => [
    ...this.colunas().map(coluna => coluna.id),
    ...(this.acoes() || this.opcoesDaLinha() ? ['acoes'] : [])
  ]);

  protected readonly colunaDoTitulo = computed(
    () => this.colunas().find(coluna => coluna.noCartao === 'titulo') ?? this.colunas()[0]
  );
  protected readonly colunaDoInicio = computed(() => this.colunas().find(coluna => coluna.noCartao === 'inicio'));
  protected readonly colunasDoCorpo = computed(() =>
    this.colunas().filter(coluna => !coluna.noCartao || coluna.noCartao === 'texto')
  );

  private readonly mapaDeTemplates = computed(() => {
    const mapa = new Map<string, TemplateRef<{ $implicit: T; cartao: boolean }>>();
    for (const celula of this.celulas()) mapa.set(celula.appCelulaDaColuna(), celula.template);
    return mapa;
  });

  protected readonly carregando = computed(() => !this.dados().hasValue() && !this.dados().error());

  protected readonly remoto = computed(() => {
    const dados = this.dados();
    const valor = dados.hasValue() ? dados.value() : undefined;
    return Array.isArray(valor) ? undefined : valor;
  });
  protected readonly total = computed(() => this.remoto()?.total ?? this.encontrados().length);

  protected readonly encontrados = computed(() => {
    const dados = this.dados();
    const filtro = this.filtro();
    const itens = dados.hasValue() ? dados.value() : [];

    if (!Array.isArray(itens)) return itens?.itens ?? [];
    return itens.filter(item => (!filtro || filtro(item)) && corresponde(item, this.colunas(), this.pesquisa()));
  });

  private readonly ordenados = computed(() => {
    const { active, direction } = this.ordem();
    const coluna = this.colunas().find(({ id }) => id === active);
    if (!coluna || !direction) {
      const compararPadrao = this.ordemPadrao();
      return compararPadrao ? [...this.encontrados()].sort(compararPadrao) : this.encontrados();
    }

    const sentido = direction === 'asc' ? 1 : -1;
    return [...this.encontrados()].sort((a, b) => sentido * comparar(coluna.valor(a), coluna.valor(b)));
  });

  protected readonly pagina = computed(() => {
    const ultima = Math.max(0, Math.ceil(this.total() / this.tamanho()) - 1);
    return Math.min(this.paginaEscolhida(), ultima);
  });

  protected readonly visiveis = computed(() => {
    if (this.remoto()) return this.encontrados();
    const inicio = this.pagina() * this.tamanho();
    return this.ordenados().slice(inicio, inicio + this.tamanho());
  });

  protected readonly filtrando = computed(() =>
    Boolean(this.pesquisa().trim() || this.filtro() || (this.escopo() && !this.escopoVazio()))
  );

  protected readonly texto = textoDaColuna;
  protected readonly identificar = (_: number, item: T) => item.id;

  ngOnInit(): void {
    this.estado.iniciar(this.rota);
  }

  protected templateDaColuna(id: string): TemplateRef<{ $implicit: T; cartao: boolean }> | null {
    return this.mapaDeTemplates().get(id) ?? null;
  }

  protected pesquisar(texto: string): void {
    this.pesquisa.set(texto);
    this.paginaEscolhida.set(0);
    this.estado.guardar(this.rota, { pesquisa: texto || null, pagina: null });
  }

  protected ordenar(ordem: Sort): void {
    this.ordem.set(ordem);
    this.paginaEscolhida.set(0);
    const sinal = ordem.direction === 'desc' ? '-' : '';
    this.estado.guardar(this.rota, { pagina: null, ordem: ordem.direction ? sinal + ordem.active : null });
  }

  protected paginar({ pageIndex, pageSize }: PageEvent): void {
    this.tamanho.set(pageSize);
    this.paginaEscolhida.set(pageIndex);
    this.estado.guardar(this.rota, {
      pagina: pageIndex > 0 ? pageIndex + 1 : null,
      itens: pageSize === TAMANHOS_DE_PAGINA[0] ? null : pageSize
    });
  }

  protected abrir(item: T, evento: MouseEvent): void {
    const rota = this.rotaDaLinha()?.(item);
    const emOutroControle = (evento.target as HTMLElement).closest('a, button') !== null;
    // Quem está copiando um CNPJ não quer sair da página
    const selecionando = Boolean(getSelection()?.toString());

    if (emOutroControle || selecionando) return;
    const ficha = this.abrirFicha();
    if (ficha) ficha(item);
    else if (rota) this.router.navigateByUrl(rota);
  }

  protected escolher({ rota, executar }: OpcaoDaLinha): void {
    if (rota) this.router.navigateByUrl(rota);
    executar?.();
  }
}

export function lerPagina(texto: string | null): number {
  const pagina = Number(texto);
  return Number.isInteger(pagina) && pagina > 0 ? pagina - 1 : 0;
}

export function lerTamanho(texto: string | null): number {
  return TAMANHOS_DE_PAGINA.find(tamanho => tamanho === Number(texto)) ?? TAMANHOS_DE_PAGINA[0];
}

function lerOrdem(texto: string | null): Sort {
  if (!texto) return { active: '', direction: '' };
  return texto.startsWith('-') ? { active: texto.slice(1), direction: 'desc' } : { active: texto, direction: 'asc' };
}
