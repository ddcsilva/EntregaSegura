import { Component, ViewEncapsulation } from '@angular/core';

/** Uma fachada: cada porta é uma unidade, e as placas acesas têm encomenda esperando. */
const FACHADA = Array.from({ length: 5 }, (_, andar) =>
  Array.from({ length: 4 }, (_, porta) => `${5 - andar}${porta + 1}`)
).flat();
const COM_ENCOMENDA = new Set(['52', '43', '31', '34', '22', '14']);

/** Página de quem ainda não entrou: a fachada de um lado e o formulário do outro. */
@Component({
  selector: 'app-moldura-de-acesso',
  template: `
    <section class="fachada" aria-label="Sobre o EntregaSegura">
      <div class="marca">
        <img src="/assets/imagens/entrega-segura-logo.png" alt="" />
        <span class="marca__nome">EntregaSegura</span>
      </div>
      <div class="portas" aria-hidden="true">
        @for (numero of fachada; track numero) {
          <span [class.acesa]="comEncomenda.has(numero)">{{ numero }}</span>
        }
      </div>
      <p>A encomenda certa, na porta certa.</p>
    </section>

    <main>
      <ng-content />
    </main>
  `,
  styleUrl: './moldura-de-acesso.scss',
  // Também dá forma ao formulário que cada página coloca aqui dentro
  encapsulation: ViewEncapsulation.None
})
export class MolduraDeAcesso {
  protected readonly fachada = FACHADA;
  protected readonly comEncomenda = COM_ENCOMENDA;
}
