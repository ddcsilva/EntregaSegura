import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Sessao } from '@app/core/sessao/sessao';
import { EntregasApi, TempoDeEspera, TiqueteDeRetirada } from '@app/features/entregas';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';

/** Um tíquete para cada encomenda que espera na portaria e, embaixo, as últimas retiradas. */
@Component({
  selector: 'app-inicio-do-morador',
  template: `
    <app-titulo [titulo]="'Olá, ' + nome" [subtitulo]="titulo()">
      <a acoes class="es-link" routerLink="/entregas" [queryParams]="{ status: 'autorizacoes' }">Autorizações</a>
    </app-titulo>
    @if (fila.error() || convites.error() || historico.error()) {
      <p role="alert">
        Algumas encomendas não puderam ser carregadas.
        <button matButton (click)="recarregar()">Tentar novamente</button>
      </p>
    }
    @if (fila.hasValue()) {
      <div class="tiquetes">
        @for (entrega of fila.value().itens; track entrega.id) {
          <article [class.atrasada]="entrega.atrasada">
            <div class="encomenda">
              <div class="linha">
                <h2>
                  <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>
                </h2>
                <app-tempo-de-espera [entrega]="entrega" />
              </div>
              <strong>Portaria · {{ entrega.nomeCondominio }}</strong>
              <p>{{ entrega.nomeTransportadora }}</p>
              @if (entrega.observacoes) {
                <p>{{ entrega.observacoes }}</p>
              }
              @if (entrega.condominioId) {
                <a class="es-link" [routerLink]="['/entregas', entrega.id]" [queryParams]="{ autorizar: 1 }"
                  >Autorizar retirada</a
                >
              }
            </div>
            <app-tiquete-de-retirada [codigo]="entrega.codigoRetirada" />
          </article>
        } @empty {
          <section class="es-card">
            <app-estado-vazio
              icone="inventory_2"
              titulo="Nenhuma encomenda pendente"
              descricao="Quando uma encomenda chegar para você, ela aparece aqui."
            />
          </section>
        }
      </div>
      @if (fila.value().total > 6) {
        <a class="es-link" routerLink="/entregas">Ver todas as pendências</a>
      }
    } @else if (fila.isLoading()) {
      <app-esqueleto-lista class="es-card" />
    }
    @if (convites.hasValue() && convites.value().total) {
      <section class="retiradas">
        <div class="linha">
          <h2>Autorizações ativas</h2>
          <a routerLink="/entregas" [queryParams]="{ status: 'autorizacoes' }">Ver todas</a>
        </div>
        <div class="tiquetes">
          @for (item of convites.value().itens; track item.id) {
            <article>
              <div class="encomenda">
                <h3>
                  <a [routerLink]="['/entregas', item.id]">{{ item.descricao }}</a>
                </h3>
                <strong>Portaria · {{ item.nomeCondominio }}</strong>
                @if (item.autorizada) {
                  <p>Leve documento com foto até {{ item.validade | date: 'dd/MM, HH:mm' }}.</p>
                } @else {
                  @for (a of item.autorizacoes; track a.id) {
                    <p>{{ a.nome }} · até {{ a.expiraEm | date: 'dd/MM, HH:mm' }}</p>
                  }
                }
              </div>
              @if (item.autorizada) {
                <app-tiquete-de-retirada [codigo]="item.codigoRetirada" />
              }
            </article>
          }
        </div>
      </section>
    }
    @if (historico.hasValue() && historico.value().total) {
      <section class="retiradas">
        <div class="linha">
          <h2>Últimas retiradas</h2>
          <a class="es-link" routerLink="/entregas" [queryParams]="{ status: 'retirada' }">Ver histórico</a>
        </div>
        <ul class="es-card">
          @for (entrega of historico.value().itens; track entrega.id) {
            <li>
              <a [routerLink]="['/entregas', entrega.id]">{{ entrega.descricao }}</a>
              <span class="es-muted">{{ entrega.dataRetirada | date: "dd/MM/yyyy 'às' HH:mm" }}</span>
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .tiquetes {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
      align-items: start;
      gap: 20px;

      > section {
        grid-column: 1 / -1;
      }
    }

    article {
      display: flex;
      flex-direction: column;
      overflow-wrap: anywhere;
      min-width: 0;
    }
    .linha {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 8px;
      width: 100%;
    }
    .encomenda {
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: flex-start;
      flex: 1;
      background: var(--es-bg-surface);
      border: 1px solid var(--es-border);
      border-top: 4px solid var(--es-primary);
      border-radius: var(--es-raio-painel) var(--es-raio-painel) 0 0;
      padding: 20px;
      font-size: 0.875rem;
      p {
        color: var(--es-text-muted);
      }
      .es-link {
        margin-top: auto;
        padding-top: 8px;
      }
    }
    .atrasada .encomenda {
      border-top-color: var(--es-papelao-escuro);
    }
    .atrasada app-tempo-de-espera {
      color: var(--es-atraso-texto);
    }
    .tiquetes {
      align-items: stretch;
    }
    article .encomenda:only-child {
      border-radius: var(--es-raio-painel);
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
  imports: [MatButton, EsqueletoLista, DatePipe, EstadoVazio, RouterLink, TempoDeEspera, TiqueteDeRetirada, Titulo]
})
export class InicioDoMorador {
  private readonly api = inject(EntregasApi);
  protected readonly fila = this.api.tiquetes('pendentes');
  protected readonly historico = this.api.tiquetes('retirada');
  protected readonly convites = this.api.tiquetes('autorizacoes');
  protected readonly nome = inject(Sessao).usuario()?.nome.split(' ')[0] ?? '';
  protected readonly titulo = computed(() => {
    const n = this.fila.hasValue() ? this.fila.value().total : 0;
    return n ? contar(n, 'encomenda', 'encomendas') + ' para retirar' : '';
  });
  protected recarregar() {
    for (const consulta of [this.fila, this.historico, this.convites]) if (consulta.error()) consulta.reload();
  }
}
