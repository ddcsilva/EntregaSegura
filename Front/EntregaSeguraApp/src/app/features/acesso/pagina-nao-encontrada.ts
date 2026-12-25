import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagina-nao-encontrada',
  template: `
    <div class="placa" aria-hidden="true">404</div>
    <h1 class="es-page-header__titulo">Página não encontrada</h1>
    <p class="es-muted">Nenhuma porta com este número. Confira o endereço ou volte para o início.</p>
    <a matButton="filled" routerLink="/inicio">Ir para o início</a>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 8vh 16px;
      text-align: center;
    }

    .placa {
      margin-bottom: 20px;
      padding: 28px 44px;
      border: 1px solid var(--es-border-strong);
      border-radius: 16px;
      color: var(--es-text-muted);
      font-size: 4rem;
      font-weight: 700;
      line-height: 1;
    }

    a {
      margin-top: 12px;
    }
  `,
  imports: [MatButton, RouterLink]
})
export class PaginaNaoEncontrada {}
