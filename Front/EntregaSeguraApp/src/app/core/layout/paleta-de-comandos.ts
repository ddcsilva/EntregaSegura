import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { Tema } from '@app/core/tema/tema';
import { normalizarTexto } from '@app/shared/texto';
import { itensDoMenuPara } from './itens-do-menu';

interface Comando {
  icone: string;
  texto: string;
  executar: () => void;
}

/** Vai para qualquer página ou ação pelo teclado: digite, escolha com as setas e aperte Enter. */
@Component({
  selector: 'app-paleta-de-comandos',
  template: `
    <div class="busca">
      <mat-icon aria-hidden="true">search</mat-icon>
      <input
        #campo
        type="text"
        role="combobox"
        placeholder="Ir para…"
        aria-label="Ir para uma página ou ação"
        aria-expanded="true"
        aria-controls="comandos"
        [attr.aria-activedescendant]="filtrados().length ? 'comando-' + atual() : null"
        [value]="termo()"
        (input)="termo.set(campo.value)"
        (keydown.arrowdown)="mover(1); $event.preventDefault()"
        (keydown.arrowup)="mover(-1); $event.preventDefault()"
        (keydown.enter)="escolher(filtrados()[atual()])"
      />
    </div>

    <div id="comandos" class="lista" role="listbox" aria-label="Páginas e ações">
      @for (comando of filtrados(); track comando.texto; let i = $index) {
        <!-- O teclado fica no campo de busca, que aponta a opção atual com aria-activedescendant -->
        <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
        <div
          class="item"
          role="option"
          [id]="'comando-' + i"
          [attr.aria-selected]="i === atual()"
          (mouseenter)="atual.set(i)"
          (click)="escolher(comando)"
        >
          <mat-icon aria-hidden="true">{{ comando.icone }}</mat-icon>
          {{ comando.texto }}
        </div>
      }
    </div>
    @if (filtrados().length === 0) {
      <p class="vazio" role="status">Nada encontrado para “{{ termo() }}”.</p>
    }
  `,
  styles: `
    .busca {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--es-border);
      color: var(--es-text-muted);
    }

    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      color: var(--es-text);
      font: inherit;
      font-size: var(--es-texto-lg);
    }

    .lista {
      max-height: min(440px, 60vh);
      padding: 8px;
      overflow-y: auto;
    }

    .item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--es-raio-controle);
      color: var(--es-text);
      font-size: var(--es-texto-md);
      cursor: pointer;

      &[aria-selected='true'] {
        background: var(--es-primary-soft);
      }

      .mat-icon {
        color: var(--es-text-muted);
      }
    }

    .vazio {
      padding: 12px 20px 28px;
      color: var(--es-text-muted);
      font-size: var(--es-texto-md);
    }
  `,
  imports: [MatIcon]
})
export class PaletaDeComandos {
  private readonly dialogRef = inject(MatDialogRef<PaletaDeComandos>);
  private readonly router = inject(Router);
  private readonly sessao = inject(Sessao);
  private readonly tema = inject(Tema);

  protected readonly termo = signal('');

  private readonly comandos = computed<Comando[]>(() => {
    const ir = (icone: string, texto: string, rota: string): Comando => ({
      icone,
      texto,
      executar: () => this.router.navigateByUrl(rota)
    });

    return [
      ...(this.sessao.possuiPerfil(Perfil.Administrador, Perfil.Sindico)
        ? [ir('grid_view', 'Unidades por condomínio', '/unidades')]
        : []),
      ...itensDoMenuPara(this.sessao.usuario()).map(({ icone, texto, rota }) => ir(icone, texto, rota)),
      ...(this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario)
        ? [ir('add', 'Nova entrega', '/entregas/novo')]
        : []),
      ir('person', 'Meu perfil', '/perfil'),
      ir('lock', 'Alterar senha', '/alterar-senha'),
      {
        icone: this.tema.escuro() ? 'light_mode' : 'dark_mode',
        texto: this.tema.escuro() ? 'Ativar modo claro' : 'Ativar modo escuro',
        executar: () => this.tema.alternar()
      },
      {
        icone: 'logout',
        texto: 'Sair',
        executar: () => this.sessao.sair()
      }
    ];
  });

  protected readonly filtrados = computed(() => {
    const busca = normalizarTexto(this.termo().trim());
    return this.comandos().filter(({ texto }) => normalizarTexto(texto).includes(busca));
  });

  /** Cada busca volta a destacar o primeiro resultado. */
  protected readonly atual = linkedSignal({ source: this.filtrados, computation: () => 0 });

  protected mover(passo: number): void {
    const total = this.filtrados().length;
    if (total === 0) return;

    this.atual.update(atual => (atual + passo + total) % total);
    document.getElementById(`comando-${this.atual()}`)?.scrollIntoView({ block: 'nearest' });
  }

  protected escolher(comando: Comando | undefined): void {
    if (!comando) return;
    this.dialogRef.close();
    comando.executar();
  }
}
