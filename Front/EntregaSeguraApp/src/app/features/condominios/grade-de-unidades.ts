import { contar } from '@app/shared/texto';
import { Component, computed, ElementRef, inject, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import type { Porta } from './mapa';

@Component({
  selector: 'app-grade-de-unidades',
  imports: [MatIcon],
  template: `<div
    class="grade"
    [class.lista]="lista()"
    [style.--colunas]="colunas()"
    [style.--compacta]="colunas() <= 7 ? colunas() : colunas() === 8 ? 4 : colunas() === 9 ? 3 : 5"
  >
    @for (a of andares(); track a.andar) {
      <div class="andar">
        <span>{{ a.andar }}º andar</span>
        <div class="portas">
          @for (p of a.portas; track p.numero) {
            @if (p.oculta) {
              <span class="oculta" aria-hidden="true">{{ p.numero }}</span>
            } @else {
              <button
                type="button"
                class="porta"
                [attr.data-unidade]="p.id"
                [class.ativa]="p.id && p.id === unidade()"
                [class.sem]="!p.id || (cadastros() && !p.moradores)"
                [class.pendente]="!cadastros() && p.pendentes"
                [class.atraso]="!cadastros() && p.atrasadas"
                [attr.aria-label]="
                  lista()
                    ? null
                    : (p.id ? 'Unidade ' : 'Criar unidade ') +
                      p.numero +
                      ', ' +
                      a.andar +
                      'º andar, ' +
                      contar(p.moradores, 'morador', 'moradores') +
                      (cadastros()
                        ? ''
                        : ', ' +
                          contar(p.pendentes, 'pendente', 'pendentes') +
                          ', ' +
                          contar(p.atrasadas, 'atrasada', 'atrasadas'))
                "
                [attr.aria-pressed]="!!p.id && p.id === unidade()"
                [attr.tabindex]="!lista() && primeira() !== p ? -1 : 0"
                (keydown)="navegar($event)"
                (click)="selecionar.emit(p)"
              >
                @if (!p.id) {
                  <mat-icon>add</mat-icon>
                }
                @if (lista()) {
                  @if (!p.id) {
                    <span class="cdk-visually-hidden">Criar</span>
                  }
                  Unidade
                }
                {{ p.numero }}
                @if (lista()) {
                  <span>{{ !p.id ? 'Sem cadastro' : contar(p.moradores, 'morador', 'moradores') }}</span><span
                    >{{ contar(p.pendentes, 'pendente', 'pendentes') }} ·
                    {{ contar(p.atrasadas, 'atrasada', 'atrasadas') }}</span
                  >
                  <span class="cdk-visually-hidden">{{ a.andar }}º andar</span>
                } @else if (cadastros() && p.moradores) {
                  <mat-icon>person</mat-icon>
                } @else if (!cadastros() && p.pendentes) {
                  <mat-icon>{{ p.atrasadas ? 'schedule' : 'inventory_2' }}</mat-icon>
                }
              </button>
            }
          }
        </div>
      </div>
    } @empty {
      <p>Nenhuma posição encontrada neste bloco.</p>
    }
  </div> `,
  styles: `
    .oculta {
      display: grid;
      place-items: center;
      height: 46px;
      background: var(--es-bg-surface-subtle);
      border-radius: 8px;
      opacity: 0.4;
    }
    .grade {
      overflow: auto;
      max-height: 65vh;
      padding: 5px;
    }
    .andar {
      display: grid;
      align-items: center;
      grid-template-columns: 68px 1fr;
      gap: 8px;
      margin-bottom: 10px;
    }
    .andar > span {
      font-size: 0.8125rem;
      color: var(--cinza);
    }
    .portas {
      display: grid;
      grid-template-columns: repeat(var(--colunas), minmax(42px, 1fr));
      gap: 7px;
    }
    button.porta {
      height: 46px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 0;
      cursor: pointer;
      color: inherit;
      font: inherit;
      border: var(--borda);
      border-radius: 8px;
      font-size: 0.9375rem;
      font-weight: 700;
      background: var(--es-bg-surface-subtle);
    }
    .porta mat-icon {
      flex-shrink: 0;
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .porta.sem {
      border: 1px dashed var(--es-border-strong);
      color: var(--cinza);
      background: transparent;
    }
    .porta.pendente {
      background: var(--es-primary-soft);
      color: var(--azul);
    }
    .porta.atraso {
      background: var(--es-atraso-bg);
      color: var(--es-atraso-fg);
    }
    .porta:hover {
      border-color: var(--azul);
      color: var(--azul);
    }
    .lista .andar,
    .lista .portas {
      display: grid;
      grid-template-columns: 1fr;
    }
    .lista .porta {
      justify-content: space-between;
      padding: 10px;
      height: auto;
      flex-wrap: wrap;
      font-size: 0.8125rem;
    }
    .lista span {
      font-weight: 500;
    }
    .porta.ativa:not(.atraso):not(.pendente) {
      background: var(--es-placa-bg);
      color: var(--es-placa-fg);
      border-style: solid;
    }
    .porta:focus-visible,
    .porta.ativa {
      outline: 2px solid var(--azul);
      outline-offset: 2px;
    }
    @container portas (max-width:555px) {
      .andar {
        grid-template-columns: 1fr;
      }
      .andar > span {
        font-weight: 600;
      }
      .portas {
        grid-template-columns: repeat(var(--colunas), minmax(0, 1fr));
      }
      .grade:not(.lista) .porta {
        flex-direction: column;
        gap: 1px;
      }
    }
    @container portas (max-width:389px) {
      .portas {
        grid-template-columns: repeat(var(--compacta), minmax(0, 1fr));
        gap: 6px;
      }
    }
  `
})
export class GradeDeUnidades {
  readonly andares = input.required<{ andar: number; portas: Porta[] }[]>();
  protected readonly contar = contar;
  protected readonly primeira = computed(() =>
    this.andares()
      .flatMap(a => a.portas)
      .find(p => !p.oculta)
  );
  readonly unidade = input.required<number | null>();
  readonly colunas = input.required<number>();
  readonly lista = input.required<boolean>();
  readonly cadastros = input.required<boolean>();
  readonly selecionar = output<Porta>();
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  protected navegar(e: KeyboardEvent): void {
    const linha = (e.target as HTMLElement).parentElement;
    if (!linha) return;
    const colunas = Math.min(
      linha.querySelectorAll('button').length,
      getComputedStyle(linha).gridTemplateColumns.split(' ').length
    );
    const salto: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: colunas, ArrowUp: -colunas };
    if (!salto[e.key]) return;
    e.preventDefault();
    const botoes = Array.from(this.raiz.nativeElement.querySelectorAll<HTMLButtonElement>('.porta'));
    botoes[botoes.indexOf(e.target as HTMLButtonElement) + salto[e.key]]?.focus();
  }
}
