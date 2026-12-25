import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export type TomDeBadge = 'notificada' | 'retirada' | 'atraso' | 'neutro';

/** Situação de um registro. O texto diz tudo; a cor só ajuda, e apenas o atraso chama a atenção. */
@Component({
  selector: 'app-badge-status',
  template: `
    <span class="es-badge" [class]="'es-badge--' + tom()">
      @if (icone()) {
        <mat-icon aria-hidden="true">{{ icone() }}</mat-icon>
      }
      {{ texto() }}
    </span>
  `,
  styles: `
    :host {
      display: flex;
    }
  `,
  imports: [MatIcon]
})
export class BadgeStatus {
  readonly texto = input.required<string>();
  readonly tom = input<TomDeBadge>('neutro');
  readonly icone = input('');
}
