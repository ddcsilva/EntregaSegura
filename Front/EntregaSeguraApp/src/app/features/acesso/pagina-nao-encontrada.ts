import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { Titulo } from '@app/shared/titulo/titulo';

@Component({
  selector: 'app-pagina-nao-encontrada',
  template: `
    <app-titulo titulo="Página não encontrada" />

    <section class="es-card">
      <app-estado-vazio
        icone="wrong_location"
        titulo="Este endereço não existe"
        descricao="Confira se o endereço foi digitado corretamente ou volte para a página inicial."
      >
        <a matButton="filled" routerLink="/inicio">Ir para o início</a>
      </app-estado-vazio>
    </section>
  `,
  imports: [EstadoVazio, MatButton, RouterLink, Titulo]
})
export class PaginaNaoEncontrada {}
