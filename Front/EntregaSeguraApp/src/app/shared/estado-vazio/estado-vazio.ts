import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-estado-vazio',
  template: `
    <div class="es-empty-state">
      @if (icone() === 'inventory_2' || icone() === 'task_alt' || icone() === 'search_off') {
        <img [src]="icone() === 'search_off' ? 'assets/busca-vazia.svg' : 'assets/fila-vazia.svg'" alt="" />
      } @else if (icone() === 'apartment') {
        <img src="assets/bloco-azul.svg" alt="" />
      } @else {
        <mat-icon aria-hidden="true">{{ icone() }}</mat-icon>
      }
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
