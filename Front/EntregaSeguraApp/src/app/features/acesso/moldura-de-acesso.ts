import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-moldura-de-acesso',
  template: `
    <main class="acesso">
      <div class="acesso__cena">
        <picture>
          <source media="(max-width: 720px)" srcset="/assets/imagens/recepcao-compacta.webp" />
          <img src="/assets/imagens/recepcao.webp" alt="" fetchpriority="high" />
        </picture>
        <p>Da chegada<br /><em>à retirada.</em></p>
      </div>
      <section class="acesso__painel">
        <div class="acesso__conteudo">
          <div class="acesso__marca">
            <img src="/assets/imagens/entrega-segura-logo.svg" width="42" height="42" alt="" />
            <span>EntregaSegura</span>
          </div>
          <ng-content />
        </div>
      </section>
    </main>
  `,
  styleUrl: './moldura-de-acesso.scss',
  // Os estilos da moldura também se aplicam ao formulário projetado pela página.
  encapsulation: ViewEncapsulation.None
})
export class MolduraDeAcesso {}
