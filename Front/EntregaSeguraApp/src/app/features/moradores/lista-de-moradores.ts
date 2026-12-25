import { Component, computed, inject } from '@angular/core';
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
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { AcoesDaLinha } from '@app/shared/tabela/acoes-da-linha';
import { BotoesDaLinha } from '@app/shared/tabela/botoes-da-linha';
import { CelulaDaColuna } from '@app/shared/tabela/celula-da-coluna';
import { Coluna } from '@app/shared/tabela/coluna';
import { Tabela } from '@app/shared/tabela/tabela';
import { Titulo } from '@app/shared/titulo/titulo';
import { Morador } from './morador.model';
import { MoradoresApi } from './moradores-api';

@Component({
  selector: 'app-lista-de-moradores',
  template: `
    <app-titulo titulo="Moradores" [contagem]="total()" subtitulo="Moradores cadastrados e suas unidades.">
      <a acoes matButton="filled" routerLink="/moradores/novo">
        <mat-icon>add</mat-icon>
        Novo Morador
      </a>
    </app-titulo>

    <app-tabela
      [colunas]="colunas"
      [dados]="moradores"
      vazioIcone="people"
      vazioTitulo="Nenhum morador cadastrado"
      vazioDescricao="Cadastre os moradores para enviar avisos de entrega."
      vazioRota="/moradores/novo"
      vazioTextoAcao="Novo Morador"
    >
      <ng-template [appCelulaDaColuna]="'nome'" let-morador>
        <div class="es-celula-dupla">
          <span class="es-celula-dupla__principal">{{ morador.pessoa.nome }}</span>
          <span class="es-celula-dupla__secundaria">{{ morador.pessoa.email }}</span>
        </div>
      </ng-template>

      <ng-template [appAcoesDaLinha]="colunas" let-morador>
        <button
          matIconButton
          type="button"
          aria-label="Reenviar acesso"
          matTooltip="Reenviar acesso"
          (click)="reenviarAcesso(morador)"
        >
          <mat-icon>key</mat-icon>
        </button>
        <app-botoes-da-linha [rota]="['/moradores', morador.id]" (excluir)="excluir(morador)" />
      </ng-template>
    </app-tabela>
  `,
  imports: [
    AcoesDaLinha,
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
export class ListaDeMoradores {
  private readonly api = inject(MoradoresApi);
  private readonly acessoApi = inject(AcessoApi);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);
  private readonly ehAdmin = inject(Sessao).possuiPerfil(Perfil.Administrador);

  protected readonly moradores = this.api.obterTodos();
  protected readonly total = computed(() => (this.moradores.hasValue() ? this.moradores.value().length : null));

  protected readonly colunas: readonly Coluna<Morador>[] = [
    ...COLUNAS_DE_PESSOA.map((coluna, i) => ({
      ...coluna,
      ...(i === 0 ? { destaqueNoCard: true } : { numerica: true })
    })),
    { id: 'ramal', titulo: 'Ramal', valor: ({ ramal }) => ramal, numerica: true },
    ...(this.ehAdmin ? [{ id: 'nomeCondominio', titulo: 'Condomínio', valor: (m: Morador) => m.nomeCondominio }] : []),
    { id: 'descricaoUnidade', titulo: 'Unidade', valor: ({ descricaoUnidade }) => descricaoUnidade }
  ];

  private readonly operacoes = criarOperacoesDaLista(this.moradores);

  protected reenviarAcesso(morador: Morador): void {
    this.dialogos
      .confirmar({
        titulo: 'Reenviar acesso',
        mensagem: `Deseja gerar uma nova senha provisória para ${morador.pessoa.nome}?`,
        informacaoAdicional: 'A senha atual deixará de funcionar e as sessões abertas serão encerradas.'
      })
      .pipe(switchMap(() => this.acessoApi.reenviar('moradores', morador.id)))
      .subscribe({
        next: () => this.avisos.sucesso('Os dados de acesso foram enviados por e-mail.'),
        error: erro => this.avisos.erro(erro)
      });
  }

  protected excluir(morador: Morador): void {
    this.operacoes.excluir(`o morador ${morador.pessoa.nome}`, () => this.api.excluir(morador.id));
  }
}
