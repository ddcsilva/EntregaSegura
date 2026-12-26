import { Component, computed, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EnderecoDaUnidade } from '@app/shared/placa-da-unidade/endereco-da-unidade';
import { Entrega } from './entrega.model';
import { TempoDeEspera } from './tempo-de-espera';

const LIMITE = 5;

/** Entregas que esperam o mesmo passo da portaria, com o botão que resolve cada uma. As mais antigas primeiro. */
@Component({
  selector: 'app-fila-de-entregas',
  template: `
    <header>
      <mat-icon class="simbolo" [class.retirada]="status() === 'notificada'" aria-hidden="true">
        {{ status() === 'recebida' ? 'notifications_active' : 'move_to_inbox' }}
      </mat-icon>
      <h2>{{ titulo() }}</h2>
      <span class="total">{{ total() }}</span>
    </header>

    <ul>
      @for (entrega of primeiras(); track entrega.id) {
        <li>
          <div class="corpo">
            <strong>{{ entrega.nomeMorador }}</strong>
            <app-endereco-da-unidade [unidade]="entrega.descricaoUnidade" [emLinha]="true" />
            <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>

            @if (mostrarCondominio()) {
              <span>{{ entrega.nomeCondominio }}</span>
            }
            <app-tempo-de-espera [entrega]="entrega" />
          </div>
          @if (entrega.condominioId) {
            <div class="acoes">
              <button matButton="outlined" type="button" (click)="agir.emit(entrega)">{{ acao() }}</button>
              @if (pesquisa() && status() === 'recebida') {
                <button matButton type="button" (click)="retirar.emit(entrega)">Confirmar retirada</button>
              }
            </div>
          } @else {
            <span>Conferência pendente</span>
          }
        </li>
      } @empty {
        <li class="es-muted">{{ textoVazio() }}</li>
      }
    </ul>

    @if (total() > primeiras().length) {
      <a
        class="es-link todas"
        routerLink="/entregas"
        [queryParams]="{ status: status(), pesquisa: pesquisa() || null }"
      >
        Ver todas as {{ total() }}
      </a>
    }
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }

    header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 18px;
      border-bottom: 1px solid var(--es-border);
    }

    .simbolo {
      flex-shrink: 0;
      color: var(--es-primary);

      &.retirada {
        color: var(--es-atraso-texto);
      }
    }

    .total {
      margin-left: auto;
      font-size: var(--es-texto-md);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 10px 12px;
      padding: 14px 18px;

      & + li {
        border-top: 1px solid var(--es-border);
      }

      &.es-muted {
        display: block;
        padding: 12px 18px 24px;
        font-size: var(--es-texto-md);
      }
    }

    .acoes {
      display: grid;
      gap: 4px;
      justify-items: start;
    }
    .corpo {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      color: var(--es-text-muted);
      font-size: var(--es-texto-sm);
      overflow-wrap: anywhere;

      a {
        color: var(--es-text);
        font-size: var(--es-texto-md);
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

      strong {
        font-size: 1rem;
        color: var(--es-text);
      }
      app-endereco-da-unidade {
        color: var(--es-primary);
      }
    }

    .todas {
      display: inline-block;
      margin: 4px 18px 18px;
      font-size: var(--es-texto-md);
    }

    @container (max-width: 410px) {
      li {
        grid-template-columns: minmax(0, 1fr);
      }

      li button {
        justify-self: start;
      }
    }
  `,
  imports: [MatButton, MatIcon, EnderecoDaUnidade, RouterLink, TempoDeEspera]
})
export class FilaDeEntregas {
  readonly titulo = input.required<string>();
  readonly textoVazio = input.required<string>();
  readonly acao = input.required<string>();
  /** Filtro da lista de entregas aberto por "Ver todas". */
  readonly status = input.required<string>();
  readonly entregas = input.required<readonly Entrega[]>();
  readonly total = input.required<number>();
  readonly pesquisa = input('');
  readonly mostrarCondominio = input(false);
  readonly retirar = output<Entrega>();
  readonly agir = output<Entrega>();

  protected readonly primeiras = computed(() =>
    [...this.entregas()].sort((a, b) => a.dataRecebimento.localeCompare(b.dataRecebimento)).slice(0, LIMITE)
  );
}
