import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';
import { Entrega } from './entrega.model';
import { TempoDeEspera } from './tempo-de-espera';

const LIMITE = 5;

/** Entregas que esperam o mesmo passo da portaria, com o botão que resolve cada uma. As mais antigas primeiro. */
@Component({
  selector: 'app-fila-de-entregas',
  template: `
    <header>
      <h2>{{ titulo() }}</h2>
      <span class="total">{{ entregas().length }}</span>
    </header>

    <ul>
      @for (entrega of primeiras(); track entrega.id) {
        <li>
          <app-placa-da-unidade formato="pilha" [unidade]="entrega.descricaoUnidade" />
          <div class="corpo">
            <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>
            <span>{{ entrega.nomeMorador }}</span>
            @if (mostrarCondominio()) {
              <span>{{ entrega.nomeCondominio }}</span>
            }
            <app-tempo-de-espera [entrega]="entrega" />
          </div>
          <button matButton="outlined" type="button" (click)="agir.emit(entrega)">{{ acao() }}</button>
        </li>
      } @empty {
        <li class="es-muted">{{ textoVazio() }}</li>
      }
    </ul>

    @if (entregas().length > primeiras().length) {
      <a class="es-link todas" routerLink="/entregas" [queryParams]="{ status: status() }">
        Ver todas as {{ entregas().length }}
      </a>
    }
  `,
  styles: `
    header {
      display: flex;
      align-items: baseline;
      gap: 8px;
      padding: 20px 20px 4px;
    }

    .total {
      color: var(--es-text-muted);
      font-size: var(--es-texto-lg);
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
      padding: 16px 20px;

      & + li {
        border-top: 1px solid var(--es-border);
      }

      &.es-muted {
        padding: 12px 20px 24px;
        font-size: var(--es-texto-md);
      }
    }

    .corpo {
      display: flex;
      flex: 1 1 150px;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      color: var(--es-text-muted);
      font-size: var(--es-texto-sm);
      overflow-wrap: anywhere;

      a {
        color: var(--es-text);
        font-size: var(--es-texto-lg);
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

      app-tempo-de-espera {
        margin-top: 4px;
      }
    }

    .todas {
      display: inline-block;
      margin: 4px 20px 20px;
      font-size: var(--es-texto-md);
    }

    @media (max-width: 480px) {
      li button {
        margin-left: 116px;
      }
    }
  `,
  imports: [MatButton, PlacaDaUnidade, RouterLink, TempoDeEspera]
})
export class FilaDeEntregas {
  readonly titulo = input.required<string>();
  readonly textoVazio = input.required<string>();
  readonly acao = input.required<string>();
  /** Filtro da lista de entregas aberto por "Ver todas". */
  readonly status = input.required<string>();
  readonly entregas = input.required<readonly Entrega[]>();
  readonly mostrarCondominio = input(false);
  readonly agir = output<Entrega>();

  protected readonly primeiras = computed(() =>
    [...this.entregas()].sort((a, b) => a.dataRecebimento.localeCompare(b.dataRecebimento)).slice(0, LIMITE)
  );
}
