import { Component, inject, input, signal, Service, OnDestroy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Avisos } from '@app/core/avisos/avisos';

@Service()
class CodigoVisivel {
  readonly atual = signal<TiqueteDeRetirada | null>(null);
}

/** O código que o morador mostra no balcão, em um tíquete de papelão com o picote embaixo. */
@Component({
  selector: 'app-tiquete-de-retirada',
  template: `
    @if (codigo(); as codigo) {
      <button type="button" matButton [attr.aria-expanded]="visivel.atual() === this" (click)="alternar()">
        <mat-icon>{{ visivel.atual() === this ? 'visibility_off' : 'visibility' }}</mat-icon>
        {{ visivel.atual() === this ? 'Ocultar código' : 'Mostrar código' }}
      </button>
      @if (visivel.atual() === this) {
        <p>Mostre este código na portaria</p>
        <strong class="codigo">{{ codigo }}</strong>
        <button matButton type="button" (click)="copiar(codigo)">
          <mat-icon>content_copy</mat-icon>
          Copiar código
        </button>
      }
    } @else {
      <strong>Retire na portaria</strong>
      <p>Confirme o local com a administração. Sem código, leve um documento com foto.</p>
    }
  `,
  styles: `
    :host {
      --mat-button-text-label-text-color: var(--es-papelao-texto);
      --mat-button-text-state-layer-color: var(--es-papelao-texto);
      --furo: 7px;

      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      padding: 8px 20px 14px;
      border-top: 1px dashed var(--es-papelao-escuro);
      background: color-mix(in srgb, var(--es-papelao) 35%, #fff9eb);
      color: var(--es-papelao-texto);
      font-size: var(--es-texto-md);
      line-height: 1.5;
      mask: radial-gradient(circle at 50% 100%, transparent var(--furo), #000 calc(var(--furo) + 0.5px)) 50% 0 / 22px
        100%;
    }

    .codigo {
      font-size: clamp(1.75rem, 10vw, 2.75rem);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.1em;
      line-height: 1.15;
    }

    button {
      margin-left: -12px;
    }
  `,
  imports: [MatButton, MatIcon]
})
export class TiqueteDeRetirada implements OnDestroy {
  protected readonly visivel = inject(CodigoVisivel);
  protected alternar() {
    this.visivel.atual.update(v => (v === this ? null : this));
  }
  ngOnDestroy() {
    if (this.visivel.atual() === this) this.visivel.atual.set(null);
  }
  readonly codigo = input.required<string | null>();

  private readonly avisos = inject(Avisos);

  protected async copiar(codigo: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(codigo);
      this.avisos.sucesso('Código de retirada copiado.');
    } catch {
      this.avisos.aviso('O navegador não deixou copiar. Selecione o código e copie manualmente.');
    }
  }
}
