import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { lerId } from '@app/core/cadastro/cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { formatarData } from '@app/shared/formatar';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Titulo } from '@app/shared/titulo/titulo';
import { DialogoRetirada } from './dialogo-retirada';
import { ConfirmarRetiradaDados, Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { BADGE_STATUS_ENTREGA, diasAguardando, StatusDaEntrega, textoTempoEspera } from './status-da-entrega';

@Component({
  selector: 'app-detalhes-da-entrega',
  template: `
    <app-titulo
      [titulo]="entrega()?.descricao ?? 'Detalhes da entrega'"
      [subtitulo]="entrega() ? entrega()!.nomeTransportadora + ' · ' + entrega()!.descricaoUnidade : ''"
      voltarPara="/entregas"
      [voltarParams]="parametrosDeVolta"
    >
      <ng-container ngProjectAs="[acoes]">
        @if (entrega(); as item) {
          @if (podeAlterar && item.status !== Status.Retirada) {
            <a matButton="outlined" [routerLink]="['/entregas', item.id, 'editar']">
              <mat-icon>edit</mat-icon>
              Editar
            </a>
            <button matButton="outlined" type="button" (click)="notificar(item)">
              <mat-icon>email</mat-icon>
              {{ item.status === Status.Notificada ? 'Reenviar aviso' : 'Notificar morador' }}
            </button>
            <button matButton="filled" type="button" (click)="confirmarRetirada(item)">
              <mat-icon>task_alt</mat-icon>
              Confirmar retirada
            </button>
          }
        }
      </ng-container>
    </app-titulo>

    @if (consulta.error()) {
      <section class="es-card painel">
        <p class="es-muted">Não foi possível carregar os detalhes desta entrega.</p>
      </section>
    } @else if (!entrega()) {
      <section class="es-card painel">
        <app-esqueleto-lista [linhas]="4" />
      </section>
    } @else if (entrega(); as item) {
      <div class="grade">
        <section class="es-card painel">
          <div class="topo-status">
            <app-badge-status
              [texto]="item.status"
              [tom]="badgeDe(item.status).tom"
              [icone]="badgeDe(item.status).icone"
            />
            @if (item.status !== Status.Retirada) {
              <app-badge-status
                [texto]="textoEspera(item.dataRecebimento)"
                [tom]="ehAtrasada(item) ? 'alerta' : 'neutro'"
                icone="schedule"
              />
            }
          </div>

          @if (ehMorador && item.status !== Status.Retirada && item.codigoRetirada) {
            <div class="pin-box">
              <div>
                <span class="pin-box__rotulo">Código de retirada na portaria</span>
                <strong class="pin-box__codigo es-tabular">{{ item.codigoRetirada }}</strong>
              </div>
              <button matButton="outlined" type="button" (click)="copiarPin(item.codigoRetirada)">
                <mat-icon>content_copy</mat-icon>
                Copiar
              </button>
            </div>
          }

          <h2 class="es-secao-titulo">Informações da entrega</h2>
          <div class="meta-grid">
            <app-campo-fixo rotulo="Destinatário" icone="person" [valor]="item.nomeMorador" />
            <app-campo-fixo rotulo="Unidade" icone="home" [valor]="item.descricaoUnidade" />
            <app-campo-fixo rotulo="Condomínio" icone="apartment" [valor]="item.nomeCondominio" />
            <app-campo-fixo rotulo="Transportadora" icone="local_shipping" [valor]="item.nomeTransportadora" />
            <app-campo-fixo rotulo="Data de recebimento" icone="event" [valor]="formatar(item.dataRecebimento)" />
            <app-campo-fixo rotulo="Recebida por" icone="badge" [valor]="item.nomeFuncionario" />
            @if (item.retiradoPor) {
              <app-campo-fixo rotulo="Retirado por" icone="how_to_reg" [valor]="item.retiradoPor" />
            }
            @if (item.nomeFuncionarioRetirada) {
              <app-campo-fixo
                rotulo="Entregue na portaria por"
                icone="support_agent"
                [valor]="item.nomeFuncionarioRetirada"
              />
            }
          </div>

          @if (item.observacoes) {
            <div class="observacoes">
              <span class="es-muted">Observações</span>
              <p>{{ item.observacoes }}</p>
            </div>
          }
        </section>

        <aside class="es-card painel">
          <h2 class="es-secao-titulo">Linha do tempo</h2>
          <ol class="timeline">
            <li class="etapa etapa--feita">
              <span class="ponto" aria-hidden="true"><mat-icon>inventory_2</mat-icon></span>
              <div class="corpo">
                <strong>Recebida na portaria</strong>
                <small class="es-tabular">{{ item.dataHoraRegistro | date: 'dd/MM/yyyy HH:mm' }}</small>
                <p>Registrada por {{ item.nomeFuncionario }}</p>
              </div>
            </li>

            <li class="etapa" [class.etapa--feita]="!!item.dataNotificacao">
              <span class="ponto" aria-hidden="true"><mat-icon>mark_email_read</mat-icon></span>
              <div class="corpo">
                <strong>Morador notificado</strong>
                @if (item.dataNotificacao; as dataNotif) {
                  <small class="es-tabular">{{ dataNotif | date: 'dd/MM/yyyy HH:mm' }}</small>
                  <p>Aviso enviado para {{ item.emailMorador }}</p>
                } @else {
                  <p class="es-muted">Aguardando envio de notificação por e-mail.</p>
                }
              </div>
            </li>

            <li class="etapa" [class.etapa--concluida]="item.status === Status.Retirada">
              <span class="ponto" aria-hidden="true"><mat-icon>task_alt</mat-icon></span>
              <div class="corpo">
                <strong>{{ item.status === Status.Retirada ? 'Entrega retirada' : 'Aguardando retirada' }}</strong>
                @if (item.dataRetirada; as dataRet) {
                  <small class="es-tabular">{{ dataRet | date: 'dd/MM/yyyy HH:mm' }}</small>
                  <p>
                    Retirada por {{ item.retiradoPor || item.nomeMorador }}
                    @if (item.nomeFuncionarioRetirada) {
                      (entregue por {{ item.nomeFuncionarioRetirada }})
                    }
                  </p>
                } @else {
                  <p class="es-muted">Disponível para retirada na portaria.</p>
                }
              </div>
            </li>
          </ol>
        </aside>
      </div>
    }
  `,
  styles: `
    .grade {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(280px, 1fr);
      gap: 16px;
      align-items: start;
    }

    .painel {
      padding: 22px;
    }

    .topo-status {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 18px;
    }

    .pin-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
      padding: 14px 16px;
      border-radius: var(--es-radius-md);
      background: var(--es-primary-soft);
      border: 1px solid var(--es-status-info-border);
    }

    .pin-box__rotulo {
      display: block;
      color: var(--es-text-muted);
      font-size: 0.75rem;
      font-weight: 500;
    }

    .pin-box__codigo {
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: var(--es-primary);
    }

    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
      gap: 12px;
    }

    .observacoes {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--es-border);
      font-size: 0.875rem;

      p {
        margin-top: 4px;
        line-height: 1.5;
      }
    }

    .timeline {
      display: flex;
      flex-direction: column;
      gap: 20px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .etapa {
      position: relative;
      display: flex;
      gap: 12px;

      &:not(:last-child)::after {
        content: '';
        position: absolute;
        left: 15px;
        top: 34px;
        bottom: -18px;
        width: 2px;
        background: var(--es-border);
      }
    }

    .ponto {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border-strong);
      color: var(--es-text-subtle);

      .mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    .etapa--feita .ponto {
      background: var(--es-status-notificada-bg);
      border-color: var(--es-status-notificada-border);
      color: var(--es-status-notificada-fg);
    }

    .etapa--concluida .ponto {
      background: var(--es-status-retirada-bg);
      border-color: var(--es-status-retirada-border);
      color: var(--es-status-retirada-fg);
    }

    .corpo {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 0.875rem;

      small {
        color: var(--es-text-subtle);
        font-size: 0.75rem;
      }

      p {
        color: var(--es-text-muted);
        font-size: 0.8125rem;
      }
    }

    @media (max-width: 900px) {
      .grade {
        grid-template-columns: 1fr;
      }
    }
  `,
  imports: [BadgeStatus, CampoFixo, DatePipe, EsqueletoLista, MatButton, MatIcon, RouterLink, Titulo]
})
export class DetalhesDaEntrega {
  readonly id = input(null, { transform: lerId });

  private readonly api = inject(EntregasApi);
  private readonly avisos = inject(Avisos);
  private readonly dialog = inject(MatDialog);
  private readonly dialogos = inject(Dialogos);
  private readonly router = inject(Router);
  private readonly sessao = inject(Sessao);

  protected readonly Status = StatusDaEntrega;
  protected readonly parametrosDeVolta = inject(EstadoDaLista).ultimo('/entregas');
  protected readonly ehMorador = this.sessao.possuiPerfil(Perfil.Morador);
  protected readonly podeAlterar = !this.ehMorador;
  protected readonly formatar = formatarData;
  protected readonly textoEspera = textoTempoEspera;
  protected readonly badgeDe = (status: StatusDaEntrega) => BADGE_STATUS_ENTREGA[status];
  protected readonly ehAtrasada = (item: Entrega) =>
    item.status !== StatusDaEntrega.Retirada && diasAguardando(item.dataRecebimento) >= 3;

  protected readonly consulta = this.api.obterPorId(this.id);
  protected readonly entrega = computed(() => (this.consulta.hasValue() ? (this.consulta.value() as Entrega) : null));

  constructor() {
    effect(() => {
      const erro = this.consulta.error();
      if (!erro) return;
      this.avisos.erro(erro);
      this.router.navigateByUrl('/entregas');
    });
  }

  protected notificar(entrega: Entrega): void {
    this.dialogos
      .confirmar({
        titulo: 'Confirmação de Envio de Notificação',
        mensagem: `Deseja enviar uma notificação de entrega para o morador ${entrega.nomeMorador}?`,
        informacaoAdicional: `Será enviado um e-mail para ${entrega.emailMorador} com os detalhes e o código de retirada.`
      })
      .pipe(switchMap(() => this.api.notificar(entrega.id)))
      .subscribe({
        next: () => {
          this.consulta.reload();
          this.avisos.sucesso('Notificação enviada para o morador com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
  }

  protected confirmarRetirada(entrega: Entrega): void {
    this.dialog
      .open<DialogoRetirada, Entrega, ConfirmarRetiradaDados>(DialogoRetirada, {
        data: entrega,
        width: '440px',
        maxWidth: '94vw'
      })
      .afterClosed()
      .pipe(
        filter((dados): dados is ConfirmarRetiradaDados => Boolean(dados)),
        switchMap(dados => this.api.confirmarRetirada(entrega.id, dados))
      )
      .subscribe({
        next: () => {
          this.consulta.reload();
          this.avisos.sucesso('Retirada da entrega confirmada com sucesso!');
        },
        error: erro => this.avisos.erro(erro)
      });
  }

  protected async copiarPin(codigo: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(codigo);
      this.avisos.sucesso('Código de retirada copiado.');
    } catch {
      this.avisos.aviso('Não foi possível copiar automaticamente.');
    }
  }
}
