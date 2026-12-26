import { numeroDoBloco } from '@app/shared/placa-da-unidade/ler-unidade';
import { MatDialog } from '@angular/material/dialog';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CondominiosApi } from '@app/features/condominios';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { FiltroDeCondominio } from '@app/shared/tabela/filtro-de-condominio';
import { itensDe } from '@app/core/api/recursos';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { abrirFichaDePessoa, COLUNA_NOME, COLUNA_TELEFONE, criarReenvioDeAcesso } from '@app/features/pessoas';
import { EnderecoDaUnidade } from '@app/shared/placa-da-unidade/endereco-da-unidade';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Morador } from './morador.model';
import { MoradoresApi } from './moradores-api';

@Component({
  selector: 'app-lista-de-moradores',
  template: `
    <app-titulo titulo="Moradores" [contagem]="total()">
      <a acoes matButton="filled" routerLink="/moradores/novo" [queryParams]="{ condominio: condominio() }">
        <mat-icon>add</mat-icon>
        Novo morador
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [filtro]="filtro()"
      [dados]="moradores"
      vazioIcone="people"
      vazioTitulo="Nenhum morador cadastrado"
      vazioDescricao="Cadastre os moradores para enviar avisos de entrega."
      [abrirFicha]="abrirFicha"
      [opcoesDaLinha]="opcoes"
    >
      @if (consulta; as locais) {
        <app-filtro-de-condominio
          filtros
          [condominios]="itensDe(locais)"
          [escolhido]="condominio()"
          (escolhidoChange)="filtrar($event)"
        />
      }
      <ng-template [appCelulaDaColuna]="'nome'" let-morador>
        <span class="es-identificacao"
          ><app-avatar-usuario [nome]="morador.pessoa.nome" /><span class="es-celula-dupla">
            <span class="es-celula-dupla__principal">{{ morador.pessoa.nome }}</span>
            <span class="es-celula-dupla__secundaria">{{ morador.pessoa.email }}</span>
          </span></span
        >
      </ng-template>

      <ng-template [appCelulaDaColuna]="'descricaoUnidade'" let-morador let-cartao="cartao">
        <a class="unidade-link" [routerLink]="['/unidades', morador.unidadeId]"
          ><mat-icon aria-hidden="true">door_front</mat-icon
          ><app-endereco-da-unidade [unidade]="morador.descricaoUnidade" [emLinha]="cartao"
        /></a>
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .unidade-link mat-icon {
      width: 18px;
      height: 18px;
      font-size: 18px;
      flex-shrink: 0;
    }
    .unidade-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      position: relative;
      z-index: 1;
      color: var(--es-primary);
      text-decoration: none;
    }
    .unidade-link:hover {
      text-decoration: underline;
    }
  `,
  imports: [
    AvatarUsuario,
    FiltroDeCondominio,
    CelulaDaColuna,
    MatButton,
    MatIcon,
    EnderecoDaUnidade,
    RouterLink,
    Tabela,
    Titulo
  ]
})
export class ListaDeMoradores {
  private readonly api = inject(MoradoresApi);
  private readonly reenviarAcesso = criarReenvioDeAcesso('moradores');
  private readonly ehAdmin = inject(Sessao).possuiPerfil(Perfil.Administrador);

  protected readonly itensDe = itensDe;
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  protected readonly consulta = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;
  protected readonly condominio = signal(
    this.ehAdmin ? Number(this.rota.snapshot.queryParamMap.get('condominio')) || null : null
  );
  protected readonly filtro = computed(() => {
    const id = this.condominio();
    return id ? (m: Morador) => m.condominioId === id : null;
  });
  protected filtrar(id: number | null): void {
    this.condominio.set(id);
    this.estado.guardar(this.rota, { condominio: id, pagina: null });
  }
  protected readonly moradores = this.api.obterTodos();
  protected readonly total = computed(() =>
    this.moradores.hasValue() ? this.moradores.value().filter(this.filtro() ?? (() => true)).length : null
  );

  protected readonly colunas: readonly Coluna<Morador>[] = [
    COLUNA_NOME,
    {
      id: 'descricaoUnidade',
      titulo: 'Unidade',
      valor: ({ descricaoUnidade }) => descricaoUnidade,
      noCartao: 'inicio'
    },
    COLUNA_TELEFONE,
    { id: 'ramal', titulo: 'Ramal', valor: ({ ramal }) => ramal },
    ...(this.ehAdmin
      ? [
          {
            id: 'nomeCondominio',
            titulo: 'Condomínio',
            valor: (m: Morador) => m.nomeCondominio,
            noCartao: 'texto' as const
          }
        ]
      : [])
  ];

  private readonly operacoes = criarOperacoesDaLista(this.moradores);

  private readonly dialogos = inject(MatDialog);
  protected readonly abrirFicha = (m: Morador) =>
    abrirFichaDePessoa(this.dialogos, {
      pessoa: m.pessoa,
      titulo: 'Ficha do morador',
      condominio: m.nomeCondominio,
      editar: '/moradores/' + m.id,
      campos: [
        { rotulo: 'Unidade', valor: m.descricaoUnidade },
        { rotulo: 'Ramal', valor: String(m.ramal) }
      ],
      mapa: {
        condominio: m.condominioId,
        bloco: numeroDoBloco(m.descricaoUnidade) ?? 1,
        unidade: m.unidadeId
      }
    });
  protected readonly opcoes = ({ id, pessoa: { nome } }: Morador): OpcaoDaLinha[] => [
    { texto: 'Editar', icone: 'edit', rota: `/moradores/${id}` },
    { texto: 'Reenviar acesso', icone: 'key', executar: () => this.reenviarAcesso(id, nome) },
    {
      texto: 'Excluir',
      icone: 'delete',
      perigosa: true,
      executar: () => this.operacoes.excluir(nome, () => this.api.excluir(id))
    }
  ];
}
