import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export type TomDeBadge = 'recebida' | 'notificada' | 'retirada' | 'alerta' | 'neutro' | 'info';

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
      display: inline-flex;
    }
  `,
  imports: [MatIcon]
})
export class BadgeStatus {
  readonly texto = input.required<string>();
  readonly tom = input<TomDeBadge>('neutro');
  readonly icone = input('');
}
