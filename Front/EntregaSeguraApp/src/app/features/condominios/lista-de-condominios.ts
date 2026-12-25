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
    @if (ehSindico) {
      <app-titulo titulo="Meu condomínio">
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
        <section class="es-card es-painel">
          <app-esqueleto-lista [linhas]="4" />
        </section>
      } @else if (meuCondominio(); as cond) {
        <section class="es-card es-painel">
          <div class="es-secao">
            <h2 class="es-secao-titulo">{{ cond.nome }}</h2>
            <dl class="es-dados">
              <div appCampoFixo rotulo="CNPJ" [valor]="formatarCnpj(cond.cnpj)"></div>
              <div appCampoFixo rotulo="E-mail" [valor]="cond.email"></div>
              <div appCampoFixo rotulo="Telefone" [valor]="formatarTel(cond.telefone)"></div>
            </dl>
          </div>

          <div class="es-secao">
            <h2 class="es-secao-titulo">Endereço</h2>
            <dl class="es-dados">
              <div appCampoFixo rotulo="Logradouro" [valor]="cond.logradouro + ', ' + cond.numero"></div>
              <div appCampoFixo rotulo="Bairro" [valor]="cond.bairro"></div>
              <div appCampoFixo rotulo="Cidade" [valor]="cond.cidade + ', ' + cond.estado"></div>
              <div appCampoFixo rotulo="CEP" [valor]="formatarCep(cond.cep)"></div>
            </dl>
          </div>

          <div class="es-secao">
            <h2 class="es-secao-titulo">Estrutura</h2>
            <dl class="es-dados">
              <div appCampoFixo rotulo="Blocos" [valor]="'' + cond.quantidadeBlocos"></div>
              <div appCampoFixo rotulo="Andares por bloco" [valor]="'' + cond.quantidadeAndares"></div>
              <div appCampoFixo rotulo="Unidades por andar" [valor]="'' + cond.quantidadeUnidades"></div>
              <div
                appCampoFixo
                rotulo="Capacidade"
                [valor]="cond.quantidadeBlocos * cond.quantidadeAndares * cond.quantidadeUnidades + ' unidades'"
              ></div>
            </dl>
          </div>
        </section>
      }
    } @else {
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
    }
  `,
  imports: [CampoFixo, CelulaDaColuna, EsqueletoLista, EstadoVazio, MatButton, MatIcon, RouterLink, Tabela, Titulo]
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

  protected readonly rotaDaLinha = ({ id }: Condominio) => `/condominios/${id}`;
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
