import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Params, RouterLink } from '@angular/router';

@Component({
  selector: 'app-titulo',
  template: `
    <header class="es-page-header">
      <div class="es-page-header__esq">
        @if (voltarPara(); as destino) {
          <a class="es-page-header__voltar" [routerLink]="destino" [queryParams]="voltarParams()">
            <mat-icon aria-hidden="true">arrow_back</mat-icon>
            {{ textoVoltar() }}
          </a>
        }
        <div class="es-page-header__linha">
          <h1 class="es-page-header__titulo">{{ titulo() }}</h1>
          @if (contagem() !== null) {
            <span class="es-page-header__contagem">{{ contagem() }}</span>
          }
        </div>
        @if (subtitulo()) {
          <p class="es-page-header__subtitulo">{{ subtitulo() }}</p>
        }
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
  readonly icone = input('');
  readonly subtitulo = input('');
  readonly contagem = input<number | null>(null);
  readonly voltarPara = input<string | null>(null);
  readonly voltarParams = input<Params | null>(null);
  readonly textoVoltar = input('Voltar');
}
