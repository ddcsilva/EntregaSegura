import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-estado-vazio',
  template: `
    <div class="es-empty-state">
      <div class="es-empty-state__icone" aria-hidden="true">
        <mat-icon>{{ icone() }}</mat-icon>
      </div>
      <h3 class="es-empty-state__titulo">{{ titulo() }}</h3>
      @if (descricao()) {
        <p class="es-empty-state__descricao">{{ descricao() }}</p>
      }
      <div class="es-empty-state__acoes">
        <ng-content />
      </div>
    </div>
  `,
  imports: [MatIcon]
})
export class EstadoVazio {
  readonly icone = input('inbox');
  readonly titulo = input.required<string>();
  readonly descricao = input('');
}
