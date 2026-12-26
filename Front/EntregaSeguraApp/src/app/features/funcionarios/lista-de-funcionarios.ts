import { MatDialog } from '@angular/material/dialog';
import { AvatarUsuario } from '@app/shared/avatar/avatar-usuario';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { abrirFichaDePessoa, COLUNA_NOME, COLUNA_TELEFONE, criarReenvioDeAcesso } from '@app/features/pessoas';
import { formatarData } from '@app/shared/formatar';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { OpcaoDaLinha } from '@app/shared/tabela/opcao-da-linha';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Cargo, NOME_DO_CARGO } from './cargo';
import { Funcionario } from './funcionario.model';
import { FuncionariosApi } from './funcionarios-api';

type FiltroSituacao = 'ativos' | 'desligados' | 'todos';

@Component({
  selector: 'app-lista-de-funcionarios',
  template: `
    <app-titulo titulo="Funcionários" [contagem]="total()">
      <a acoes matButton="filled" routerLink="/funcionarios/novo">
        <mat-icon>add</mat-icon>
        Novo funcionário
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="funcionarios"
      [filtro]="filtroSituacao()"
      [linhaInativa]="estaDesligado"
      vazioIcone="badge"
      vazioTitulo="Nenhum funcionário encontrado"
      vazioDescricao="Cadastre porteiros, zeladores ou síndicos."
      [abrirFicha]="abrirFicha"
      [opcoesDaLinha]="opcoes"
    >
      <div filtros class="es-filtros-grupo" role="group" aria-label="Filtrar por situação">
        @for (opcao of opcoesSituacao(); track opcao.id) {
          <button
            type="button"
            class="es-filtro-pill"
            [attr.aria-pressed]="situacao() === opcao.id"
            (click)="filtrar(opcao.id)"
          >
            {{ opcao.rotulo }}
            <span class="es-filtro-pill__contagem">{{ opcao.quantidade }}</span>
          </button>
        }
      </div>

      <ng-template [appCelulaDaColuna]="'nome'" let-func>
        <span class="es-identificacao"
          ><app-avatar-usuario [nome]="func.pessoa.nome" /><span class="es-celula-dupla">
            <span class="es-celula-dupla__principal">{{ func.pessoa.nome }}</span>
            <span class="es-celula-dupla__secundaria">{{ func.pessoa.email }}</span>
          </span></span
        >
      </ng-template>
      <ng-template [appCelulaDaColuna]="'cargo'" let-func>
        <span class="cargo"
          ><mat-icon>{{ icones[func.cargo] }}</mat-icon
          >{{ cargos[func.cargo] }}</span
        >
      </ng-template>
    </app-tabela>
  `,
  styles: `
    .cargo {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-weight: 600;
    }
    .cargo mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--es-primary);
    }
  `,
  imports: [AvatarUsuario, CelulaDaColuna, MatButton, MatIcon, RouterLink, Tabela, Titulo]
})
export class ListaDeFuncionarios {
  private readonly api = inject(FuncionariosApi);
  private readonly reenviarAcesso = criarReenvioDeAcesso('funcionarios');
  private readonly sessao = inject(Sessao);

  private readonly ehAdmin = this.sessao.possuiPerfil(Perfil.Administrador);

  protected readonly funcionarios = this.api.obterTodos();
  private readonly rota = inject(ActivatedRoute);
  private readonly estado = inject(EstadoDaLista);
  private readonly inicial = this.rota.snapshot.queryParamMap.get('situacao');
  protected readonly situacao = signal<FiltroSituacao>(
    this.inicial === 'desligados' || this.inicial === 'todos' ? this.inicial : 'ativos'
  );
  protected filtrar(situacao: FiltroSituacao): void {
    this.situacao.set(situacao);
    this.estado.guardar(this.rota, { situacao: situacao === 'ativos' ? null : situacao, pagina: null });
  }

  protected readonly opcoesSituacao = computed(() => {
    const lista = this.funcionarios.hasValue() ? this.funcionarios.value() : [];
    const desligados = lista.filter(f => Boolean(f.dataDemissao)).length;
    const ativos = lista.length - desligados;

    return [
      { id: 'ativos' as const, rotulo: 'Ativos', quantidade: ativos },
      { id: 'desligados' as const, rotulo: 'Desligados', quantidade: desligados },
      { id: 'todos' as const, rotulo: 'Todos', quantidade: lista.length }
    ];
  });

  protected readonly filtroSituacao = computed(() => {
    const atual = this.situacao();
    if (atual === 'todos') return null;
    return atual === 'ativos' ? (f: Funcionario) => !f.dataDemissao : (f: Funcionario) => Boolean(f.dataDemissao);
  });

  protected readonly total = computed(() => {
    if (!this.funcionarios.hasValue()) return null;
    const filtro = this.filtroSituacao();
    const lista = this.funcionarios.value();
    return filtro ? lista.filter(filtro).length : lista.length;
  });

  protected readonly colunas: readonly Coluna<Funcionario>[] = [
    COLUNA_NOME,
    COLUNA_TELEFONE,
    { id: 'cargo', titulo: 'Cargo', valor: ({ cargo }) => NOME_DO_CARGO[cargo] },
    ...(this.ehAdmin
      ? [
          {
            id: 'nomeCondominio',
            titulo: 'Condomínio',
            valor: (f: Funcionario) => f.nomeCondominio,
            noCartao: 'texto' as const
          }
        ]
      : []),
    {
      id: 'situacao',
      titulo: 'Situação',
      valor: ({ dataDemissao }) => (dataDemissao ? 'Desligado' : 'Ativo'),
      texto: ({ dataDemissao }) => (dataDemissao ? `Desligado em ${formatarData(dataDemissao)}` : 'Ativo')
    }
  ];

  protected readonly estaDesligado = (funcionario: Funcionario) => Boolean(funcionario.dataDemissao);
  /** Um síndico não altera outro. */
  private readonly podeEditar = (funcionario: Funcionario) => this.ehAdmin || funcionario.cargo !== Cargo.Sindico;

  private readonly operacoes = criarOperacoesDaLista(this.funcionarios);

  protected readonly icones: Record<string, string> = { Sindico: 'domain', Zelador: 'handyman', Porteiro: 'badge' };
  protected readonly cargos: Record<string, string> = NOME_DO_CARGO;
  private readonly dialogos = inject(MatDialog);
  protected readonly abrirFicha = (f: Funcionario) =>
    abrirFichaDePessoa(this.dialogos, {
      pessoa: f.pessoa,
      titulo: 'Ficha do funcionário',
      condominio: f.nomeCondominio,
      editar: this.podeEditar(f) ? '/funcionarios/' + f.id : null,
      campos: [
        { rotulo: 'Cargo', valor: NOME_DO_CARGO[f.cargo] },
        { rotulo: 'Admissão', valor: formatarData(f.dataAdmissao) },
        { rotulo: 'Situação', valor: f.dataDemissao ? 'Desligado em ' + formatarData(f.dataDemissao) : 'Ativo' }
      ]
    });

  protected readonly opcoes = (funcionario: Funcionario): OpcaoDaLinha[] => {
    if (!this.podeEditar(funcionario)) return [];

    const { id, pessoa } = funcionario;
    return [
      { texto: 'Editar', icone: 'edit', rota: `/funcionarios/${id}` },
      { texto: 'Reenviar acesso', icone: 'key', executar: () => this.reenviarAcesso(id, pessoa.nome) },
      {
        texto: 'Excluir',
        icone: 'delete',
        perigosa: true,
        executar: () => this.operacoes.excluir(pessoa.nome, () => this.api.excluir(id))
      }
    ];
  };
}
