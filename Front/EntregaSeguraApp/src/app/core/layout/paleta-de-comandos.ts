import { Component, computed, inject, signal } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { Tema } from '@app/core/tema/tema';
import { normalizarTexto } from '@app/shared/texto';
import { ITENS_DO_MENU } from './itens-do-menu';

interface Comando {
  grupo: 'Navegação' | 'Ações rápidas';
  icone: string;
  texto: string;
  detalhe?: string;
  executar: () => void;
}

@Component({
  selector: 'app-paleta-de-comandos',
  template: `
    <div class="paleta">
      <div class="busca">
        <mat-icon aria-hidden="true">search</mat-icon>
        <input
          #campo
          type="text"
          class="campo"
          placeholder="Buscar página ou ação…"
          aria-label="Buscar página ou ação"
          [value]="termo()"
          (input)="termo.set(campo.value)"
        />
        <kbd class="atalho">Esc</kbd>
      </div>

      <div class="lista" role="menu">
        @for (comando of filtrados(); track comando.texto) {
          <button type="button" class="item" role="menuitem" (click)="escolher(comando)">
            <mat-icon aria-hidden="true">{{ comando.icone }}</mat-icon>
            <span class="texto">
              <strong>{{ comando.texto }}</strong>
              @if (comando.detalhe) {
                <small>{{ comando.detalhe }}</small>
              }
            </span>
            <span class="grupo">{{ comando.grupo }}</span>
          </button>
        } @empty {
          <p class="vazio">Nenhum comando encontrado.</p>
        }
      </div>
    </div>
  `,
  styles: `
    .paleta {
      display: flex;
      flex-direction: column;
      min-width: min(90vw, 480px);
      background: var(--es-bg-surface);
      color: var(--es-text);
    }

    .busca {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--es-border);
      color: var(--es-text-muted);
    }

    .campo {
      flex: 1;
      border: none;
      background: transparent;
      color: var(--es-text);
      font: inherit;
      font-size: 0.9375rem;
      outline: none;
    }

    .atalho {
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid var(--es-border-strong);
      background: var(--es-bg-surface-subtle);
      color: var(--es-text-muted);
      font-family: inherit;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .lista {
      display: flex;
      flex-direction: column;
      max-height: 340px;
      padding: 8px;
      overflow-y: auto;
    }

    .item {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 10px 12px;
      border: none;
      border-radius: var(--es-radius-md);
      background: transparent;
      color: var(--es-text);
      font: inherit;
      text-align: left;
      cursor: pointer;

      &:hover,
      &:focus-visible {
        background: var(--es-bg-surface-hover);
        outline: none;
      }

      .mat-icon {
        color: var(--es-text-muted);
      }
    }

    .texto {
      display: flex;
      flex-direction: column;
      flex: 1;
      font-size: 0.875rem;

      small {
        color: var(--es-text-muted);
        font-size: 0.75rem;
      }
    }

    .grupo {
      color: var(--es-text-subtle);
      font-size: 0.7rem;
      font-weight: 600;
    }

    .vazio {
      padding: 24px;
      text-align: center;
      color: var(--es-text-muted);
      font-size: 0.875rem;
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
    const usuario = this.sessao.usuario();
    if (!usuario) return [];

    const navegacao: Comando[] = ITENS_DO_MENU.filter(item => item.perfis.includes(usuario.perfil)).map(item => ({
      grupo: 'Navegação',
      icone: item.icone,
      texto: item.texto,
      detalhe: item.rota,
      executar: () => this.router.navigateByUrl(item.rota)
    }));

    const acoes: Comando[] = [
      ...(this.sessao.possuiPerfil(Perfil.Sindico, Perfil.Funcionario)
        ? [
            {
              grupo: 'Ações rápidas' as const,
              icone: 'add_box',
              texto: 'Nova entrega',
              detalhe: 'Registrar recebimento na portaria',
              executar: () => this.router.navigateByUrl('/entregas/novo')
            }
          ]
        : []),
      {
        grupo: 'Ações rápidas',
        icone: 'person',
        texto: 'Meu perfil',
        detalhe: 'Foto e dados da conta',
        executar: () => this.router.navigateByUrl('/perfil')
      },
      {
        grupo: 'Ações rápidas',
        icone: 'lock',
        texto: 'Alterar senha',
        executar: () => this.router.navigateByUrl('/alterar-senha')
      },
      {
        grupo: 'Ações rápidas',
        icone: this.tema.escuro() ? 'light_mode' : 'dark_mode',
        texto: this.tema.escuro() ? 'Ativar modo claro' : 'Ativar modo escuro',
        executar: () => this.tema.alternar()
      },
      {
        grupo: 'Ações rápidas',
        icone: 'logout',
        texto: 'Sair',
        executar: () => this.sessao.sair()
      }
    ];

    return [...navegacao, ...acoes];
  });

  protected readonly filtrados = computed(() => {
    const busca = normalizarTexto(this.termo());
    if (!busca) return this.comandos();

    return this.comandos().filter(
      comando =>
        normalizarTexto(comando.texto).includes(busca) || normalizarTexto(comando.detalhe ?? '').includes(busca)
    );
  });

  protected escolher(comando: Comando): void {
    this.dialogRef.close();
    comando.executar();
  }
}
