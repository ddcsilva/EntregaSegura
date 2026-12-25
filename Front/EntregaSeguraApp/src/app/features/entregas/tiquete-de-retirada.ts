import { Component, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Avisos } from '@app/core/avisos/avisos';

/** O código que o morador mostra no balcão, em um tíquete de papelão com o picote embaixo. */
@Component({
  selector: 'app-tiquete-de-retirada',
  template: `
    @if (codigo(); as codigo) {
      <p>Mostre este código na portaria</p>
      <strong class="codigo">{{ codigo }}</strong>
      <button matButton type="button" (click)="copiar(codigo)">
        <mat-icon>content_copy</mat-icon>
        Copiar código
      </button>
    } @else {
      <strong>Retire na portaria</strong>
      <p>Esta encomenda não tem código. Diga seu nome e a sua unidade a quem estiver na portaria.</p>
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
      padding: 20px 24px 22px;
      border-top: 6px solid var(--es-papelao-escuro);
      background: var(--es-papelao);
      color: var(--es-papelao-texto);
      font-size: var(--es-texto-md);
      line-height: 1.5;
      mask: radial-gradient(circle at 50% 100%, transparent var(--furo), #000 calc(var(--furo) + 0.5px)) 50% 0 / 22px
        100%;
    }

    .codigo {
      font-size: clamp(2.5rem, 13vw, 3.25rem);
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
export class TiqueteDeRetirada {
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
