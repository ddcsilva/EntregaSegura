import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

const CORES = [
  { bg: '#dbeafe', fg: '#1e3a8a' },
  { bg: '#e0f2fe', fg: '#0c4a6e' },
  { bg: '#dcfce7', fg: '#14532d' },
  { bg: '#fef3c7', fg: '#78350f' },
  { bg: '#ede9fe', fg: '#4c1d95' },
  { bg: '#ffe4e6', fg: '#881337' }
];

@Component({
  selector: 'app-avatar-usuario',
  template: `
    @if (editavel()) {
      <button
        type="button"
        class="avatar avatar--clicavel"
        [class]="'avatar--' + tamanho()"
        aria-label="Trocar foto"
        matTooltip="Trocar foto"
        [disabled]="desabilitado()"
        (click)="trocarFoto.emit()"
      >
        @if (fotoValida(); as url) {
          <img class="avatar__img" alt="" [src]="url" (error)="falhaNaFoto.set(true)" />
        } @else {
          <span
            class="avatar__iniciais"
            aria-hidden="true"
            [attr.data-iniciais]="iniciais()"
            [style.background]="paleta().bg"
            [style.color]="paleta().fg"
          ></span>
        }
        @if (!desabilitado()) {
          <span class="avatar__badge" aria-hidden="true">
            <mat-icon>photo_camera</mat-icon>
          </span>
        }
      </button>
    } @else {
      <span class="avatar" [class]="'avatar--' + tamanho()" aria-hidden="true">
        @if (fotoValida(); as url) {
          <img class="avatar__img" alt="" [src]="url" (error)="falhaNaFoto.set(true)" />
        } @else {
          <span
            class="avatar__iniciais"
            aria-hidden="true"
            [attr.data-iniciais]="iniciais()"
            [style.background]="paleta().bg"
            [style.color]="paleta().fg"
          ></span>
        }
      </span>
    }
  `,
  styles: `
    .avatar {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      padding: 0;
      border: 2px solid rgb(255 255 255 / 18%);
      border-radius: 50%;
      background: transparent;
      font-family: inherit;
      vertical-align: middle;
    }

    .avatar--sm {
      width: 34px;
      height: 34px;
      font-size: 0.75rem;
    }

    .avatar--md {
      width: 44px;
      height: 44px;
      font-size: 0.9375rem;
    }

    .avatar--lg {
      width: 84px;
      height: 84px;
      font-size: 1.75rem;
      border-color: var(--es-border);
    }

    .avatar--clicavel {
      cursor: pointer;

      &:disabled {
        cursor: default;
      }

      &:focus-visible {
        outline: 2px solid var(--es-sidebar-accent);
        outline-offset: 2px;
      }
    }

    .avatar__img,
    .avatar__iniciais {
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }

    .avatar__img {
      display: block;
      object-fit: cover;
    }

    .avatar__iniciais {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      letter-spacing: 0.02em;

      &::after {
        content: attr(data-iniciais);
      }
    }

    .avatar__badge {
      position: absolute;
      right: -5px;
      bottom: -5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 19px;
      height: 19px;
      border-radius: 50%;
      background: var(--es-primary);
      color: var(--es-on-primary);
      border: 2px solid var(--es-bg-sidebar);

      .mat-icon {
        font-size: 11px;
        width: 11px;
        height: 11px;
      }
    }

    .avatar--lg .avatar__badge {
      right: -2px;
      bottom: -2px;
      width: 28px;
      height: 28px;
      border-color: var(--es-bg-surface);

      .mat-icon {
        font-size: 15px;
        width: 15px;
        height: 15px;
      }
    }
  `,
  imports: [MatIcon, MatTooltip]
})
export class AvatarUsuario {
  readonly nome = input('');
  readonly foto = input<string | null>(null);
  readonly tamanho = input<'sm' | 'md' | 'lg'>('md');
  readonly editavel = input(false);
  readonly desabilitado = input(false);
  readonly trocarFoto = output<void>();

  protected readonly falhaNaFoto = linkedSignal({
    source: this.foto,
    computation: () => false
  });

  protected readonly fotoValida = computed(() => {
    const url = this.foto();
    return url && !this.falhaNaFoto() ? url : null;
  });

  protected readonly iniciais = computed(() => {
    const partes = this.nome().trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return 'ES';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  });

  protected readonly paleta = computed(() => {
    const texto = this.nome();
    let soma = 0;
    for (let i = 0; i < texto.length; i++) soma += texto.charCodeAt(i);
    return CORES[soma % CORES.length];
  });
}
