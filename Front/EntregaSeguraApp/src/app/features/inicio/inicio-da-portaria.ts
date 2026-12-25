import { Component, computed, inject, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { itensDe } from '@app/core/api/recursos';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import {
  criarOperacoesDaEntrega,
  Entrega,
  estaAtrasada,
  FilaDeEntregas,
  StatusDaEntrega
} from '@app/features/entregas';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { hoje, paraDataIso } from '@app/shared/datas/datas';
import { EstadoVazio } from '@app/shared/estado-vazio/estado-vazio';
import { contar } from '@app/shared/texto';
import { Titulo } from '@app/shared/titulo/titulo';

/** O que falta fazer na portaria, em duas filas: avisar e entregar. */
@Component({
  selector: 'app-inicio-da-portaria',
  template: `
    <app-titulo [titulo]="titulo()" [subtitulo]="subtitulo()">
      <ng-content select="[acoes]" ngProjectAs="[acoes]" />
    </app-titulo>

    <div class="grade" [class.grade--admin]="ehAdmin">
      @if (pendentes().length === 0) {
        <section class="es-card vazio">
          <app-estado-vazio
            icone="task_alt"
            titulo="Tudo em dia na portaria"
            descricao="Nenhuma encomenda espera aviso ou retirada."
          />
        </section>
      } @else {
        <app-fila-de-entregas
          class="es-card"
          titulo="Avisar o morador"
          textoVazio="Todos os moradores já foram avisados."
          acao="Notificar morador"
          status="recebida"
          [entregas]="paraAvisar()"
          [mostrarCondominio]="ehAdmin"
          (agir)="operacoes.notificar($event)"
        />
        <app-fila-de-entregas
          class="es-card"
          titulo="Aguardando retirada"
          textoVazio="Ninguém avisado está com encomenda para retirar."
          acao="Confirmar retirada"
          status="notificada"
          [entregas]="paraEntregar()"
          [mostrarCondominio]="ehAdmin"
          (agir)="operacoes.confirmarRetirada($event)"
        />
      }

      @if (ehAdmin) {
        <section class="es-card condominios">
          <h2>Por condomínio</h2>
          <ul>
            @for (condominio of condominios(); track condominio.id) {
              <li>
                <a routerLink="/entregas" [queryParams]="{ status: 'pendentes', condominio: condominio.id }">
                  <span class="nome">{{ condominio.nome }}</span>
                  <span class="es-muted">{{ condominio.situacao }}</span>
                  @if (condominio.atrasadas) {
                    <app-badge-status tom="atraso" [texto]="condominio.atrasadas" />
                  }
                </a>
                <mat-icon aria-hidden="true">chevron_right</mat-icon>
              </li>
            }
          </ul>
        </section>
      }
    </div>
  `,
  styles: `
    .grade {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
      align-items: start;
      gap: 20px;
    }

    .vazio {
      grid-column: 1 / -1;
    }

    .condominios {
      h2 {
        padding: 20px 20px 8px;
      }

      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        position: relative;
        display: flex;
        align-items: center;
        padding: 14px 16px 14px 20px;

        &:hover {
          background: var(--es-bg-surface-subtle);
        }

        & + li {
          border-top: 1px solid var(--es-border);
        }
      }

      a {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        color: inherit;
        font-size: var(--es-texto-sm);
        text-decoration: none;

        /* A linha inteira é a área do link */
        &::after {
          content: '';
          position: absolute;
          inset: 0;
        }

        &:focus-visible {
          outline: 0;

          &::after {
            outline: 2px solid var(--es-primary);
            outline-offset: -2px;
          }
        }
      }

      .nome {
        font-size: var(--es-texto-md);
        font-weight: 600;
      }

      .mat-icon {
        color: var(--es-text-muted);
      }
    }

    @media (min-width: 1200px) {
      .grade--admin {
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);

        .condominios {
          grid-area: 1 / 2 / span 2 / 3;
        }

        .vazio {
          grid-column: 1;
        }
      }
    }
  `,
  imports: [BadgeStatus, EstadoVazio, FilaDeEntregas, MatIcon, RouterLink, Titulo]
})
export class InicioDaPortaria {
  readonly entregas = input.required<Entrega[]>();
  /** Uma entrega foi avisada ou retirada: os dados precisam ser buscados de novo. */
  readonly mudou = output<void>();

  protected readonly ehAdmin = inject(Sessao).possuiPerfil(Perfil.Administrador);
  protected readonly operacoes = criarOperacoesDaEntrega({
    reload: () => {
      this.mudou.emit();
      return true;
    }
  });
  private readonly consultaDeCondominios = this.ehAdmin ? inject(CondominiosApi).obterTodos() : null;

  protected readonly paraAvisar = computed(() => this.entregas().filter(e => e.status === StatusDaEntrega.Recebida));
  protected readonly paraEntregar = computed(() =>
    this.entregas().filter(e => e.status === StatusDaEntrega.Notificada)
  );
  protected readonly pendentes = computed(() => [...this.paraAvisar(), ...this.paraEntregar()]);

  protected readonly titulo = computed(() => {
    const total = this.pendentes().length;
    return total === 0
      ? 'Nenhuma encomenda na portaria'
      : contar(total, 'encomenda na portaria', 'encomendas na portaria');
  });

  protected readonly subtitulo = computed(() => {
    const atrasadas = this.pendentes().filter(estaAtrasada).length;
    const hojeIso = paraDataIso(hoje());
    // A API envia a hora em UTC, que à noite já é o dia seguinte
    const retiradas = this.entregas().filter(
      ({ dataRetirada }) => dataRetirada && paraDataIso(new Date(dataRetirada)) === hojeIso
    ).length;

    return [
      ...(atrasadas > 0 ? [contar(atrasadas, 'atrasada', 'atrasadas')] : []),
      retiradas > 0 ? contar(retiradas, 'retirada hoje', 'retiradas hoje') : 'nenhuma retirada hoje'
    ]
      .join(', ')
      .replace(/^n/, 'N');
  });

  protected readonly condominios = computed(() => {
    if (!this.consultaDeCondominios) return [];

    return itensDe(this.consultaDeCondominios).map(({ id, nome }) => {
      const pendentes = this.pendentes().filter(({ condominioId }) => condominioId === id);
      const atrasadas = pendentes.filter(estaAtrasada).length;
      return {
        id,
        nome,
        situacao: pendentes.length > 0 ? contar(pendentes.length, 'pendente', 'pendentes') : 'Nada pendente',
        atrasadas: atrasadas > 0 ? contar(atrasadas, 'atrasada', 'atrasadas') : ''
      };
    });
  });
}
