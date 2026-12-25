import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Titulo } from '@app/shared/titulo/titulo';

@Component({
  selector: 'app-pagina-nao-encontrada',
  template: `
    <app-titulo icone="wrong_location" titulo="Página não encontrada" />

    <p>Este endereço não existe. Confira se ele foi digitado corretamente.</p>
    <a matButton="filled" routerLink="/entregas">Ir para as entregas</a>
  `,
  styles: `
    p {
      margin: 2em 0 1em;
    }
  `,
  imports: [MatButton, RouterLink, Titulo]
})
export class PaginaNaoEncontrada {}
