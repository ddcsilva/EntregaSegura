import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-estado-vazio',
  template: `
    <div class="es-empty-state">
      <mat-icon aria-hidden="true">{{ icone() }}</mat-icon>
      <h2 class="es-empty-state__titulo">{{ titulo() }}</h2>
      @if (descricao()) {
        <p class="es-empty-state__descricao">{{ descricao() }}</p>
      }
      <div class="es-empty-state__acoes"><ng-content /></div>
    </div>
  `,
  imports: [MatIcon]
})
export class EstadoVazio {
  readonly icone = input('inbox');
  readonly titulo = input.required<string>();
  readonly descricao = input('');
}
