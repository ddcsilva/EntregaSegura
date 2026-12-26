import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { BuscaNoMapa } from './busca-no-mapa';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { contar } from '@app/shared/texto';
import { textoTempoEspera } from '@app/features/entregas';
import { SeletorDeBlocos } from './seletor-de-blocos';
import { GradeDeUnidades } from './grade-de-unidades';
import { httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal, effect, ElementRef } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, Params } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { firstValueFrom } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Titulo } from '@app/shared/titulo/titulo';
import { formatarTelefone } from '@app/shared/formatar';
import { UnidadesApi } from '@app/features/unidades';
import { CondominiosApi } from './condominios-api';
import { Condominio } from './condominio.model';

interface Resumo {
  numero: number;
  pendentes: number;
  atrasadas: number;
}
export interface Porta extends Resumo {
  id: number | null;
  andar: number;
  moradores: number;
  oculta?: boolean;
}
export interface Mapa extends Pick<
  Condominio,
  | 'id'
  | 'nome'
  | 'quantidadeBlocos'
  | 'quantidadeAndares'
  | 'quantidadeUnidades'
  | 'diasParaAtraso'
  | 'horasParaLembrete'
> {
  blocos: (Resumo & { unidades: number })[];
  portas: Porta[];
  pendentes: number;
  atrasadas: number;
  semUnidade: number;
}
interface Registro {
  atrasada: boolean;
  id: number;
  descricao: string;
  dataRecebimento: string;
  dataRetirada: string;
  nome: string;
  enderecoOrigem: string;
  condominioOrigem: string;
  retiradoPor: string;
}
interface Ficha {
  numero: number;
  andar: number;
  bloco: number;
  moradores: { id: number; nome: string; ramal: number; telefone: string }[];
  pendentes: Registro[];
  historico: Registro[];
  proxima: boolean;
}
@Component({
  selector: 'app-mapa',
  host: { '[class.ficha-aberta]': '!!unidade() && mapa.hasValue()' },
  templateUrl: './mapa.html',
  styleUrl: './mapa.scss',
  imports: [
    EstadoVazio,
    BuscaNoMapa,
    EsqueletoLista,
    SeletorDeBlocos,
    GradeDeUnidades,
    MatButton,
    MatIcon,
    RouterLink,
    Titulo,
    DatePipe
  ]
})
export class MapaCondominio {
  private readonly rota = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly estado = inject(EstadoDaLista);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);
  private readonly api = inject(CondominiosApi);
  private readonly unidades = inject(UnidadesApi);
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly params = toSignal(this.rota.paramMap, { requireSync: true });
  private readonly query = toSignal(this.rota.queryParamMap, { requireSync: true });
  protected readonly id = computed(() => Number(this.params().get('id')));
  protected readonly bloco = computed(() => Number(this.query().get('bloco')) || 1);
  protected readonly unidade = computed(() => Number(this.query().get('unidade')) || null);
  protected readonly lista = computed(() => this.query().get('vista') === 'lista');
  protected readonly cadastros = computed(() => this.query().get('destaque') === 'cadastros');
  protected readonly pagina = computed(() => Number(this.query().get('historico')) || 1);
  protected readonly busca = computed(() => this.query().get('busca') ?? this.query().get('pesquisa') ?? '');
  protected readonly andar = computed(() => Number(this.query().get('andar')) || 0);
  protected readonly tempo = textoTempoEspera;
  protected readonly contar = contar;
  protected readonly deMoradores =
    this.router.currentNavigation()?.previousNavigation?.finalUrl?.toString().split('?')[0] === '/moradores';
  protected readonly voltarMoradores = this.estado.ultimo('/moradores');
  protected readonly crescente = computed(() => this.query().get('ordem') === 'andar');
  protected readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.andares().length / 5)));
  protected readonly paginaLista = computed(() =>
    Math.min(this.totalPaginas(), Math.max(1, Math.floor(Number(this.query().get('pagina')) || 1)))
  );
  protected readonly visiveis = computed(() => {
    const andares = this.andares();
    return this.lista() ? andares.slice(5 * (this.paginaLista() - 1), 5 * this.paginaLista()) : andares;
  });
  protected readonly ocupada = signal(false);
  protected readonly telefone = formatarTelefone;
  private readonly url = computed(() => URL_API + '/condominios/' + this.id() + '/mapa');
  protected readonly mapa = httpResource<Mapa>(() => this.url() + '?bloco=' + this.bloco());
  protected readonly ficha = httpResource<Ficha>(() =>
    this.unidade() ? this.url() + '/' + this.unidade() + '?pagina=' + this.pagina() : undefined
  );
  protected readonly opcoesAndar = computed(() =>
    Array.from({ length: this.mapa.hasValue() ? this.mapa.value().quantidadeAndares : 0 }, (_, i) => i + 1)
  );
  protected readonly atrasos = computed(() =>
    this.ficha.hasValue() ? this.ficha.value().pendentes.filter(e => e.atrasada).length : 0
  );
  protected readonly encontrados = computed(() =>
    this.andares().reduce((n, a) => n + a.portas.filter(p => !p.oculta).length, 0)
  );
  protected readonly vazio = computed(() => this.mapa.hasValue() && this.mapa.value().blocos.every(b => !b.unidades));
  protected readonly andares = computed(() => {
    const m = this.mapa.value();
    if (!m) return [];
    const indice = new Map(m.portas.map(p => [p.andar * 100 + p.numero, p]));
    const termo = this.busca()
      .trim()
      .toLowerCase()
      .replace(/^unidade\s*/, '');
    return Array.from({ length: m.quantidadeAndares }, (_, i) => {
      const andar = this.lista() && this.crescente() ? i + 1 : m.quantidadeAndares - i;
      const portas = Array.from({ length: m.quantidadeUnidades }, (_, j) => {
        const numero = j + 1;
        return (
          indice.get(andar * 100 + numero) ?? { andar, numero, id: null, moradores: 0, pendentes: 0, atrasadas: 0 }
        );
      }).map(p => ({
        ...p,
        oculta: !!(
          (this.andar() && andar !== this.andar()) ||
          (termo && String(p.numero) !== termo && andar + '-' + p.numero !== termo)
        )
      }));
      return { andar, portas: this.lista() ? portas.filter(p => !p.oculta) : portas };
    }).filter(a => a.portas.length);
  });
  protected filtrar(params: Params) {
    this.mudar({ ...params, unidade: null, historico: null, pesquisa: null, pagina: null });
  }
  protected abrirMorador(bloco: number, unidade: number) {
    this.mudar({
      bloco,
      unidade,
      historico: null,
      pagina: null,
      andar: null,
      busca: null,
      pesquisa: null,
      vista: null
    });
    this.focarFicha = true;
  }
  private focarFicha = false;
  constructor() {
    effect(() => {
      if (this.mapa.hasValue() && this.ficha.hasValue() && this.focarFicha) {
        this.focarFicha = false;
        requestAnimationFrame(() => this.raiz.nativeElement.querySelector<HTMLElement>('aside')?.focus());
      }
    });
    effect(() => {
      this.query();
      this.estado.iniciar(this.rota);
    });
    effect(() => {
      const ficha = this.ficha.hasValue() ? this.ficha.value() : null;
      if (ficha && ficha.bloco !== this.bloco()) this.mudar({ bloco: ficha.bloco });
    });
  }
  protected mudar(params: Params): void {
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }
  protected escolher(p: Porta): void {
    if (!p.id) {
      void this.router.navigate(['/unidades/novo'], {
        queryParams: { condominio: this.id(), andar: p.andar, numero: p.numero, bloco: this.bloco(), mapa: this.id() }
      });
      return;
    }
    this.mudar({ unidade: p.id, historico: null });
    this.focarFicha = true;
  }
  protected voltar(): void {
    const unidade = this.unidade();
    this.mudar({ unidade: null, historico: null });
    requestAnimationFrame(() => {
      const porta = this.raiz.nativeElement.querySelector<HTMLElement>('[data-unidade="' + unidade + '"]');
      (porta ?? this.raiz.nativeElement.querySelector('input'))?.focus();
    });
  }
  protected async gerar(m: Mapa): Promise<void> {
    if (
      !(await firstValueFrom(
        this.dialogos.perguntar({
          titulo: 'Gerar unidades em massa',
          mensagem:
            'Criar as ' +
            m.quantidadeBlocos * m.quantidadeAndares * m.quantidadeUnidades +
            ' unidades de ' +
            m.nome +
            '?',
          acao: 'Gerar unidades'
        })
      ))
    )
      return;
    this.ocupada.set(true);
    try {
      await firstValueFrom(this.api.criarUnidades(m));
      this.mapa.reload();
      this.avisos.sucesso('Unidades criadas.');
    } catch (e) {
      this.avisos.erro(e);
    } finally {
      this.ocupada.set(false);
    }
  }
  protected async excluir(): Promise<void> {
    const id = this.unidade();
    if (
      !id ||
      !(await firstValueFrom(
        this.dialogos.perguntar({
          titulo: 'Excluir unidade?',
          mensagem: 'O histórico de entregas será preservado.',
          acao: 'Excluir',
          perigosa: true
        })
      ))
    )
      return;
    try {
      await firstValueFrom(this.unidades.excluir(id));
      this.mudar({ unidade: null });
      this.mapa.reload();
      this.avisos.sucesso('Unidade excluída.');
    } catch (e) {
      this.avisos.erro(e);
    }
  }
}
