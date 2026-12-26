import { EntregasApi } from '@app/features/entregas';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Fachada } from './fachada';
import { contar } from '@app/shared/texto';
import { Component, computed, inject, effect, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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

    <ng-template #cartao let-c>
      <a class="condominio" [routerLink]="rotaDaLinha(c)">
        <div class="dados">
          <app-fachada
            [blocos]="c.quantidadeBlocos"
            [andares]="c.quantidadeAndares"
            [unidades]="c.quantidadeUnidades"
          />
          <div>
            <h2>{{ c.nome }}</h2>
            <p>{{ c.bairro }} · {{ c.cidade }} / {{ c.estado }}</p>
            <p>
              {{ contar(c.quantidadeBlocos, 'bloco', 'blocos') }} ·
              {{ contar(c.unidadesCadastradas, 'unidade', 'unidades') }}
            </p>
          </div>
        </div>
        <div class="movimento">
          @if (resumo.hasValue()) {
            @let total = totais().get(c.id);
            <span><mat-icon>inventory_2</mat-icon>{{ contar(total?.pendentes ?? 0, 'pendente', 'pendentes') }}</span>
            @if (total?.atrasadas) {
              <span class="atrasadas"
                ><mat-icon>schedule</mat-icon>{{ contar(total!.atrasadas, 'atrasada', 'atrasadas') }}</span
              >
            }
          } @else if (!resumo.error()) {
            <span>Consultando…</span>
          }
          <span class="abrir">Ver mapa <mat-icon>arrow_forward</mat-icon></span>
        </div>
      </a>
    </ng-template>
    @if (resumo.error() && galeria()) {
      <p role="alert">
        Pendências indisponíveis. <button type="button" matButton (click)="resumo.reload()">Tentar novamente</button>
      </p>
    }
    <app-tabela
      [galeria]="galeria() ? cartao : null"
      [colunas]="colunas"
      [dados]="condominios"
      vazioIcone="apartment"
      vazioTitulo="Nenhum condomínio cadastrado"
      vazioDescricao="Cadastre um condomínio para começar a gerenciar unidades, moradores e entregas."
      [rotaDaLinha]="rotaDaLinha"
      [opcoesDaLinha]="opcoes"
    >
      <div filtros class="es-segmentos" role="group" aria-label="Visualização">
        <button type="button" [attr.aria-pressed]="galeria()" (click)="alternar(true)">
          <mat-icon>grid_view</mat-icon>Galeria
        </button>
        <button type="button" [attr.aria-pressed]="!galeria()" (click)="alternar(false)">
          <mat-icon>list</mat-icon>Lista
        </button>
      </div>
      <ng-template [appCelulaDaColuna]="'nome'" let-cond>
        <span class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ cond.nome }}</span>
          <span class="es-celula-dupla__secundaria">{{ formatarCnpj(cond.cnpj) }}</span>
        </span>
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .condominio {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      height: 100%;
      padding: 20px 22px 16px;
      text-decoration: none;
      color: var(--es-text);
      box-sizing: border-box;
    }
    .condominio:focus-visible {
      outline: 2px solid var(--es-primary);
      outline-offset: -3px;
      border-radius: var(--es-raio-painel);
    }
    .dados {
      display: grid;
      grid-template-columns: minmax(80px, 28%) 1fr;
      align-items: center;
      gap: 18px;
      padding-right: 16px;
    }
    app-fachada {
      height: 90px;
    }
    h2 {
      font-size: 1.04rem;
      letter-spacing: -0.3px;
      overflow-wrap: anywhere;
      line-height: 1.35;
    }
    p {
      font-size: var(--es-texto-sm);
      color: var(--es-text-muted);
      margin: 5px 0 0;
    }
    .movimento {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 16px;
      padding-top: 14px;
      border-top: 1px solid var(--es-border);
      font-size: var(--es-texto-sm);
      font-weight: 600;
    }
    .movimento span,
    .es-segmentos button {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .abrir {
      margin-left: auto;
      color: var(--es-primary);
    }
    .atrasadas {
      color: var(--es-atraso-texto);
    }
    mat-icon {
      width: 18px;
      height: 18px;
      font-size: 18px;
    }
    @media (max-width: 520px) {
      .condominio {
        padding: 14px;
      }
      .dados {
        gap: 10px;
        grid-template-columns: 62px 1fr;
      }
      .movimento {
        gap: 8px;
        font-size: 12px;
      }
      .abrir {
        margin-left: auto;
      }
    }
  `,
  imports: [Fachada, CelulaDaColuna, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeCondominios {
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  protected readonly galeria = signal(this.rota.snapshot.queryParamMap.get('vista') !== 'lista');
  protected alternar(galeria: boolean) {
    this.galeria.set(galeria);
    this.estado.guardar(this.rota, { vista: galeria ? null : 'lista' });
  }
  protected readonly contar = contar;
  protected readonly resumo = inject(EntregasApi).resumo();
  protected readonly totais = computed(() => {
    const resultado = new Map<number, { pendentes: number; atrasadas: number }>();
    if (this.resumo.hasValue())
      for (const l of this.resumo.value().locais) {
        if (l.condominio === null) continue;
        const atual = resultado.get(l.condominio) ?? { pendentes: 0, atrasadas: 0 };
        atual.pendentes += l.recebidas + l.notificadas;
        atual.atrasadas += l.atrasadas;
        resultado.set(l.condominio, atual);
      }
    return resultado;
  });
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
