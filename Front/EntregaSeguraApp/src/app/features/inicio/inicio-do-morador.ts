import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Sessao } from '@app/core/sessao/sessao';
import { Entrega, StatusDaEntrega, TempoDeEspera, TiqueteDeRetirada } from '@app/features/entregas';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';

/** Um tíquete para cada encomenda que espera na portaria e, embaixo, as últimas retiradas. */
@Component({
  selector: 'app-inicio-do-morador',
  template: `
    <app-titulo [titulo]="titulo()" />

    <div class="tiquetes">
      @for (entrega of pendentes(); track entrega.id) {
        <article>
          <app-tiquete-de-retirada [codigo]="entrega.codigoRetirada" />
          <div class="es-card encomenda">
            <h2>
              <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>
            </h2>
            <p>{{ entrega.nomeTransportadora }}</p>
            @if (entrega.observacoes) {
              <p>{{ entrega.observacoes }}</p>
            }
            <app-tempo-de-espera [entrega]="entrega" />
          </div>
        </article>
      } @empty {
        <section class="es-card">
          <app-estado-vazio
            icone="inventory_2"
            titulo="Nenhuma encomenda pendente"
            descricao="Quando uma encomenda chegar para você, ela aparece aqui com o código de retirada."
          />
        </section>
      }
    </div>

    @if (retiradas().length > 0) {
      <section class="retiradas">
        <h2>Últimas retiradas</h2>
        <ul class="es-card">
          @for (entrega of retiradas(); track entrega.id) {
            <li>
              <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>
              <span class="es-muted">{{ entrega.dataRetirada | date: "dd/MM/yyyy 'às' HH:mm" }}</span>
            </li>
          }
        </ul>
        <a class="es-link" routerLink="/entregas">Ver todas as entregas</a>
      </section>
    }
  `,
  styles: `
    .tiquetes {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
      align-items: start;
      gap: 24px;

      > section {
        grid-column: 1 / -1;
      }
    }

    /* A encomenda sai de trás do picote do tíquete */
    .encomenda {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      margin-top: -12px;
      padding: 28px 24px 20px;
      border-radius: 0 0 var(--es-raio-painel) var(--es-raio-painel);

      p {
        color: var(--es-text-muted);
        font-size: var(--es-texto-md);
      }

      app-tempo-de-espera {
        margin-top: 8px;
      }
    }

    app-tiquete-de-retirada {
      position: relative;
      z-index: 1;
    }

    a:not(.es-link) {
      color: inherit;
      font-weight: 600;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }

      &:focus-visible {
        outline: 2px solid var(--es-primary);
        outline-offset: 2px;
      }
    }

    .retiradas {
      margin-top: 40px;

      ul {
        margin: 12px 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 16px;
        padding: 14px 20px;
        font-size: var(--es-texto-md);

        & + li {
          border-top: 1px solid var(--es-border);
        }
      }

      .es-link {
        font-size: var(--es-texto-md);
      }
    }
  `,
  imports: [DatePipe, EstadoVazio, RouterLink, TempoDeEspera, TiqueteDeRetirada, Titulo]
})
export class InicioDoMorador {
  readonly entregas = input.required<Entrega[]>();

  private readonly nome = inject(Sessao).usuario()?.nome.split(' ')[0] ?? '';

  protected readonly pendentes = computed(() => this.entregas().filter(e => e.status !== StatusDaEntrega.Retirada));
  protected readonly retiradas = computed(() =>
    this.entregas()
      .filter(e => e.status === StatusDaEntrega.Retirada)
      .sort((a, b) => (b.dataRetirada ?? '').localeCompare(a.dataRetirada ?? ''))
      .slice(0, 5)
  );

  protected readonly titulo = computed(() => {
    const total = this.pendentes().length;
    return `Olá, ${this.nome}${total > 0 ? `. Você tem ${contar(total, 'encomenda', 'encomendas')} na portaria` : ''}`;
  });
}
