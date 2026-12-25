import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** Informação somente leitura para telas de detalhe ou resumo de formulários. */
@Component({
  selector: 'app-campo-fixo',
  template: `
    <div class="fixo">
      <span class="fixo__rotulo">{{ rotulo() }}</span>
      <span class="fixo__valor">
        @if (icone()) {
          <mat-icon aria-hidden="true">{{ icone() }}</mat-icon>
        }
        {{ valor() || '—' }}
      </span>
    </div>
  `,
  styles: `
    .fixo {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 12px;
      border-radius: var(--es-radius-md);
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border);
    }

    .fixo__rotulo {
      color: var(--es-text-muted);
      font-size: 0.75rem;
      font-weight: 500;
    }

    .fixo__valor {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--es-text);
      font-size: 0.9rem;
      font-weight: 500;

      .mat-icon {
        font-size: 17px;
        width: 17px;
        height: 17px;
        color: var(--es-text-muted);
      }
    }
  `,
  imports: [MatIcon]
})
export class CampoFixo {
  readonly rotulo = input.required<string>();
  readonly icone = input('');
  readonly valor = input.required<string>();
}
