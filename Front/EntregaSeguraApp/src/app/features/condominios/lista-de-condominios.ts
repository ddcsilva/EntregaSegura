import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { formatarCep, formatarCnpj, formatarTelefone } from '@app/shared/formatar';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Condominio } from './condominio.model';
import { CondominiosApi } from './condominios-api';

@Component({
  selector: 'app-lista-de-condominios',
  template: `
    @if (ehSindico) {
      <app-titulo titulo="Meu Condomínio" subtitulo="Dados cadastrais, endereço e estrutura do condomínio.">
        @if (meuCondominio(); as cond) {
          <a acoes matButton="filled" [routerLink]="['/condominios', cond.id]">
            <mat-icon>edit</mat-icon>
            Editar condomínio
          </a>
        }
      </app-titulo>

      @if (condominios.error()) {
        <section class="es-card">
          <app-estado-vazio icone="cloud_off" titulo="Não foi possível carregar os dados do condomínio.">
            <button matButton="outlined" type="button" (click)="condominios.reload()">Tentar novamente</button>
          </app-estado-vazio>
        </section>
      } @else if (!meuCondominio()) {
        <section class="es-card painel">
          <app-esqueleto-lista [linhas]="4" />
        </section>
      } @else if (meuCondominio(); as cond) {
        <section class="es-card painel">
          <div class="es-secao">
            <h2 class="es-secao-titulo">{{ cond.nome }}</h2>
            <div class="es-campos">
              <app-campo-fixo rotulo="CNPJ" icone="badge" [valor]="formatarCnpj(cond.cnpj)" />
              <app-campo-fixo rotulo="E-mail" icone="mail" [valor]="cond.email" />
              <app-campo-fixo rotulo="Telefone" icone="phone" [valor]="formatarTel(cond.telefone)" />
            </div>
          </div>

          <div class="es-secao">
            <h2 class="es-secao-titulo">Endereço</h2>
            <div class="es-campos">
              <app-campo-fixo rotulo="Logradouro" icone="location_on" [valor]="cond.logradouro + ', ' + cond.numero" />
              <app-campo-fixo rotulo="Bairro" [valor]="cond.bairro" />
              <app-campo-fixo rotulo="Cidade / UF" [valor]="cond.cidade + ' / ' + cond.estado" />
              <app-campo-fixo rotulo="CEP" [valor]="formatarCep(cond.cep)" />
            </div>
          </div>

          <div class="es-secao">
            <h2 class="es-secao-titulo">Estrutura</h2>
            <div class="es-campos">
              <app-campo-fixo rotulo="Blocos" icone="apartment" [valor]="String(cond.quantidadeBlocos)" />
              <app-campo-fixo rotulo="Andares por bloco" [valor]="String(cond.quantidadeAndares)" />
              <app-campo-fixo rotulo="Unidades por andar" [valor]="String(cond.quantidadeUnidades)" />
              <app-campo-fixo
                rotulo="Capacidade total"
                [valor]="cond.quantidadeBlocos * cond.quantidadeAndares * cond.quantidadeUnidades + ' unidades'"
              />
            </div>
          </div>
        </section>
      }
    } @else {
      <app-titulo titulo="Condomínios" [contagem]="total()" subtitulo="Condomínios cadastrados na plataforma.">
        @if (podeCriarEExcluir) {
          <a acoes matButton="filled" routerLink="/condominios/novo">
            <mat-icon>add</mat-icon>
            Novo Condomínio
          </a>
        }
      </app-titulo>

      <app-tabela
        [colunas]="colunas"
        [dados]="condominios"
        vazioIcone="apartment"
        vazioTitulo="Nenhum condomínio cadastrado"
        vazioDescricao="Cadastre um condomínio para começar a gerenciar unidades, moradores e entregas."
        vazioRota="/condominios/novo"
        vazioTextoAcao="Novo Condomínio"
      >
        <ng-template [appCelulaDaColuna]="'nome'" let-cond>
          <div class="es-celula-dupla">
            <span class="es-celula-dupla__principal">{{ cond.nome }}</span>
            <span class="es-celula-dupla__secundaria es-tabular">{{ formatarCnpj(cond.cnpj) }}</span>
          </div>
        </ng-template>

        <ng-template [appAcoesDaLinha]="colunas" let-condominio>
          <app-botoes-da-linha
            [rota]="['/condominios', condominio.id]"
            [podeExcluir]="podeCriarEExcluir"
            (excluir)="excluir(condominio)"
          />
        </ng-template>
      </app-tabela>
    }
  `,
  styles: `
    .painel {
      padding: 24px;
    }
  `,
  imports: [
    AcoesDaLinha,
    BotoesDaLinha,
    CampoFixo,
    CelulaDaColuna,
    EsqueletoLista,
    EstadoVazio,
    MatButton,
    MatIcon,
    RouterLink,
    Tabela,
    Titulo
  ]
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

  protected readonly formatarTel = formatarTelefone;
  protected readonly formatarCnpj = formatarCnpj;
  protected readonly formatarCep = formatarCep;
  protected readonly String = String;

  protected readonly colunas: readonly Coluna<Condominio>[] = [
    { id: 'nome', titulo: 'Condomínio', valor: ({ nome }) => nome, destaqueNoCard: true },
    {
      id: 'telefone',
      titulo: 'Telefone',
      valor: ({ telefone }) => telefone,
      texto: ({ telefone }) => formatarTelefone(telefone),
      numerica: true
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
