import { Component, computed, inject, signal } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { criarOperacoesDaLista } from '@app/core/cadastro/operacoes-da-lista';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { AcessoApi, COLUNAS_DE_PESSOA } from '@app/features/pessoas';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { formatarData } from '@app/shared/formatar';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Cargo, NOME_DO_CARGO } from './cargo';
import { Funcionario } from './funcionario.model';
import { FuncionariosApi } from './funcionarios-api';

type FiltroSituacao = 'ativos' | 'desligados' | 'todos';

@Component({
  selector: 'app-lista-de-funcionarios',
  template: `
    <app-titulo
      titulo="Funcionários"
      [contagem]="total()"
      [subtitulo]="
        ehSindico ? 'Gerencie porteiros e zeladores do seu condomínio.' : 'Equipe de portaria, zeladoria e síndicos.'
      "
    >
      <a acoes matButton="filled" routerLink="/funcionarios/novo">
        <mat-icon>add</mat-icon>
        Novo Funcionário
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
      vazioRota="/funcionarios/novo"
      vazioTextoAcao="Novo Funcionário"
    >
      <div filtros class="es-filtros-grupo" role="group" aria-label="Filtrar por situação">
        @for (opcao of opcoesSituacao(); track opcao.id) {
          <button
            type="button"
            class="es-filtro-pill"
            [attr.aria-pressed]="situacao() === opcao.id"
            (click)="situacao.set(opcao.id)"
          >
            {{ opcao.rotulo }}
            <span class="es-filtro-pill__contagem">{{ opcao.quantidade }}</span>
          </button>
        }
      </div>

      <ng-template [appCelulaDaColuna]="'nome'" let-func>
        <div class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ func.pessoa.nome }}</span>
          <span class="es-celula-dupla__secundaria">{{ func.pessoa.email }}</span>
        </div>
      </ng-template>

      <ng-template [appCelulaDaColuna]="'cargo'" let-func>
        <app-badge-status [texto]="textoCargo(func.cargo)" [tom]="func.cargo === Cargo.Sindico ? 'info' : 'neutro'" />
      </ng-template>

      <ng-template [appCelulaDaColuna]="'situacao'" let-func>
        <app-badge-status
          [texto]="func.dataDemissao ? 'Desligado (' + formatar(func.dataDemissao) + ')' : 'Ativo'"
          [tom]="func.dataDemissao ? 'neutro' : 'retirada'"
          [icone]="func.dataDemissao ? 'person_off' : 'check_circle'"
        />
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas" let-funcionario>
        @if (podeEditar(funcionario)) {
          <button
            matIconButton
            type="button"
            aria-label="Reenviar acesso"
            matTooltip="Reenviar acesso"
            (click)="reenviarAcesso(funcionario)"
          >
            <mat-icon>key</mat-icon>
          </button>
          <app-botoes-da-linha [rota]="['/funcionarios', funcionario.id]" (excluir)="excluir(funcionario)" />
        }
      </ng-template>
    </app-tabela>
  `,
  imports: [
    AcoesDaLinha,
    BadgeStatus,
    BotoesDaLinha,
    CelulaDaColuna,
    MatButton,
    MatIcon,
    MatIconButton,
    MatTooltip,
    RouterLink,
    Tabela,
    Titulo
  ]
})
export class ListaDeFuncionarios {
  private readonly api = inject(FuncionariosApi);
  private readonly acessoApi = inject(AcessoApi);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);
  private readonly sessao = inject(Sessao);

  protected readonly Cargo = Cargo;
  protected readonly formatar = formatarData;
  protected readonly textoCargo = (cargo: Cargo): string => NOME_DO_CARGO[cargo];
  protected readonly ehAdmin = this.sessao.possuiPerfil(Perfil.Administrador);
  protected readonly ehSindico = this.sessao.possuiPerfil(Perfil.Sindico);

  protected readonly funcionarios = this.api.obterTodos();
  protected readonly situacao = signal<FiltroSituacao>('ativos');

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
    ...COLUNAS_DE_PESSOA.map((coluna, i) => ({
      ...coluna,
      ...(i === 0 ? { destaqueNoCard: true } : { numerica: true })
    })),
    { id: 'cargo', titulo: 'Cargo', valor: ({ cargo }) => NOME_DO_CARGO[cargo] },
    ...(this.ehAdmin
      ? [{ id: 'nomeCondominio', titulo: 'Condomínio', valor: (f: Funcionario) => f.nomeCondominio }]
      : []),
    { id: 'situacao', titulo: 'Situação', valor: ({ dataDemissao }) => (dataDemissao ? 'Desligado' : 'Ativo') }
  ];

  protected readonly estaDesligado = (funcionario: Funcionario) => Boolean(funcionario.dataDemissao);
  protected readonly podeEditar = (funcionario: Funcionario) => this.ehAdmin || funcionario.cargo !== Cargo.Sindico;

  private readonly operacoes = criarOperacoesDaLista(this.funcionarios);

  protected reenviarAcesso(funcionario: Funcionario): void {
    this.dialogos
      .confirmar({
        titulo: 'Reenviar acesso',
        mensagem: `Deseja gerar uma nova senha provisória para ${funcionario.pessoa.nome}?`,
        informacaoAdicional: 'A senha atual deixará de funcionar e as sessões abertas serão encerradas.'
      })
      .pipe(switchMap(() => this.acessoApi.reenviar('funcionarios', funcionario.id)))
      .subscribe({
        next: () => this.avisos.sucesso('Os dados de acesso foram enviados por e-mail.'),
        error: erro => this.avisos.erro(erro)
      });
  }

  protected excluir(funcionario: Funcionario): void {
    this.operacoes.excluir(`o funcionário ${funcionario.pessoa.nome}`, () => this.api.excluir(funcionario.id));
  }
}
