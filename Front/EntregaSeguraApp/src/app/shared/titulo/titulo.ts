import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Params, RouterLink } from '@angular/router';

/**
 * Cabeçalho de uma página. Vários elementos em `acoes` dentro de um `@if` precisam de um
 * `<ng-container ngProjectAs="[acoes]">` em volta: soltos, o Angular não os coloca no lugar.
 */
@Component({
  selector: 'app-titulo',
  template: `
    @if (voltarPara(); as destino) {
      <a class="es-page-header__voltar" [routerLink]="destino" [queryParams]="voltarParams()">
        <mat-icon aria-hidden="true">arrow_back</mat-icon>
        Voltar
      </a>
    }
    <header class="es-page-header">
      <div class="es-page-header__linha">
        <ng-content select="[antes]" />
        <div class="es-page-header__esq">
          <h1 class="es-page-header__titulo">
            {{ titulo() }}
            @if (contagem() !== null) {
              <span class="es-page-header__contagem">{{ contagem() }}</span>
            }
          </h1>
          <ng-content select="[subtituloPersonalizado]" />
          @if (subtitulo()) {
            <p class="es-page-header__subtitulo">{{ subtitulo() }}</p>
          }
        </div>
      </div>

      <div class="es-page-header__acoes">
        <ng-content select="[acoes]" />
      </div>
    </header>
  `,
  imports: [MatIcon, RouterLink]
})
export class Titulo {
  readonly titulo = input.required<string>();
  readonly subtitulo = input('');
  readonly contagem = input<number | null>(null);
  readonly voltarPara = input<string | null>(null);
  readonly voltarParams = input<Params | null>(null);
}
