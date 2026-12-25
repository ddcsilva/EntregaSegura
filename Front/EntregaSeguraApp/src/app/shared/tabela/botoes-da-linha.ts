import { Component, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';

/** Editar e excluir, iguais em todas as listas. */
@Component({
  selector: 'app-botoes-da-linha',
  template: `
    <a
      matIconButton
      class="botao-principal"
      [routerLink]="rota()"
      [attr.aria-label]="textoDeAbrir()"
      [matTooltip]="textoDeAbrir()"
      (click)="$event.stopPropagation()"
    >
      <mat-icon>{{ somenteLeitura() ? 'visibility' : 'edit' }}</mat-icon>
    </a>
    @if (podeExcluir()) {
      <button
        matIconButton
        type="button"
        class="botao-perigo"
        aria-label="Excluir"
        matTooltip="Excluir"
        (click)="$event.stopPropagation(); excluir.emit()"
      >
        <mat-icon>delete</mat-icon>
      </button>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [MatIcon, MatIconButton, MatTooltip, RouterLink]
})
export class BotoesDaLinha {
  readonly rota = input.required<unknown[]>();
  readonly podeExcluir = input(true);
  readonly somenteLeitura = input(false);
  readonly excluir = output<void>();

  protected readonly textoDeAbrir = () => (this.somenteLeitura() ? 'Ver detalhes' : 'Editar');
}
