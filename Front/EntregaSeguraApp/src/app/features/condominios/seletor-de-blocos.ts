import { contar } from '@app/shared/texto';
import { Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import type { Mapa } from './mapa';

@Component({
  selector: 'app-seletor-de-blocos',
  imports: [MatIcon],
  template: `
    <div class="blocos">
      @for (b of mapa().blocos; track b.numero) {
        <button class="es-card bloco" [attr.aria-pressed]="bloco() === b.numero" (click)="selecionar.emit(b.numero)">
          <img
            [src]="b.numero % 2 ? 'assets/bloco-azul.svg' : 'assets/bloco-verde.svg'"
            alt=""
            width="86"
            height="84"
          />
          <span
            ><strong>Bloco {{ b.numero }}</strong>
            @if (cadastros()) {
              <span>{{ b.unidades }} de {{ mapa().quantidadeAndares * mapa().quantidadeUnidades }} unidades</span>
            } @else {
              <span
                >{{ contar(b.pendentes, 'pendente', 'pendentes') }}
                <b [class.prazo]="b.atrasadas">{{ contar(b.atrasadas, 'atrasada', 'atrasadas') }}</b></span
              >
            }
          </span>
          @if (bloco() === b.numero) {
            <mat-icon>check_circle</mat-icon>
          }
        </button>
      }
    </div>
  `,
  styles: `
    button:not([matButton]) {
      background: var(--es-bg-surface);
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    button:hover:not([matButton]) {
      background: var(--es-bg-surface-hover);
    }
    button:focus-visible {
      outline: 2px solid var(--azul);
      outline-offset: 2px;
    }
    .blocos {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr));
      gap: 12px;
      margin: 16px 0;
      max-height: 264px;
      overflow: auto;
      padding: 3px;
    }
    .bloco {
      position: relative;
      gap: 16px;
      text-align: left;
      padding: 12px 18px;
      border: var(--borda);
      color: var(--cinza);
    }
    .bloco[aria-pressed='true'] {
      border-color: var(--azul);
      box-shadow: 0 0 0 1px var(--azul);
      background: linear-gradient(105deg, var(--es-primary-soft), var(--es-bg-surface));
    }
    .bloco mat-icon {
      position: absolute;
      right: 12px;
      top: 12px;
      color: var(--azul);
    }
    .bloco strong {
      display: block;
      font-size: 1.125rem;
      margin-bottom: 6px;
      color: var(--es-text);
    }
    .bloco span span {
      font-size: 0.8125rem;
      color: var(--cinza);
    }

    .bloco {
      display: flex;
      align-items: center;
    }
    .bloco mat-icon {
      width: 19px;
      height: 19px;
      font-size: 19px;
    }
    .prazo {
      color: var(--es-atraso-texto);
    }
    .bloco b::before {
      content: ' · ';
    }
    @media (max-width: 620px) {
      .bloco b::before {
        content: '';
      }
      .blocos {
        display: flex;
        gap: 10px;
      }
      .bloco {
        padding: 10px;
        flex: 1;
        min-width: 145px;
        gap: 4px;
        flex-direction: column;
        text-align: center;
      }
      .bloco img {
        width: 58px;
        height: 56px;
      }
      .bloco strong {
        font-size: 0.9375rem;
      }
      .bloco span span,
      .bloco span b {
        font-size: 0.75rem;
        display: block;
      }
    }
  `
})
export class SeletorDeBlocos {
  protected readonly contar = contar;
  readonly mapa = input.required<Mapa>();
  readonly bloco = input.required<number>();
  readonly cadastros = input.required<boolean>();
  readonly selecionar = output<number>();
}
