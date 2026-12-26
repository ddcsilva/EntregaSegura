import { Embalagem } from './embalagem';
import { Autorizacoes } from './autorizacoes';
import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { Avisos } from '@app/core/avisos/avisos';
import { lerId } from '@app/core/cadastro/cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { EsqueletoLista } from '@app/shared/esqueleto/esqueleto-lista';
import { formatarData } from '@app/shared/formatar';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';

import { Titulo } from '@app/shared/titulo/titulo';
import { AvisoEntrega, Entrega } from './entrega.model';
import { EntregasApi } from './entregas-api';
import { criarOperacoesDaEntrega } from './operacoes-da-entrega';
import { BADGE_STATUS_ENTREGA, StatusDaEntrega } from './status-da-entrega';
import { TempoDeEspera } from './tempo-de-espera';
import { TiqueteDeRetirada } from './tiquete-de-retirada';

@Component({
  selector: 'app-detalhes-da-entrega',
  template: `
    <app-titulo
      [titulo]="entrega()?.descricao ?? 'Detalhes da entrega'"
      [voltarPara]="destino"
      [voltarParams]="parametrosDeVolta"
    >
      @if (entrega(); as item) {
        <app-placa-da-unidade
          antes
          formato="grande"
          [unidade]="item.descricaoUnidade || 'Autorização'"
          [retirada]="item.status === Status.Retirada"
        />
      }
      <ng-container ngProjectAs="[acoes]">
        @if (entrega(); as item) {
          @if (!ehMorador && item.condominioId && item.status !== Status.Retirada) {
            <a matButton [routerLink]="['/entregas', item.id, 'editar']">Editar</a>
            @if (item.status === Status.Recebida) {
              <button matButton="outlined" type="button" (click)="operacoes.confirmarRetirada(item)">
                Confirmar retirada
              </button>
              <button matButton="filled" type="button" (click)="operacoes.notificar(item)">Notificar morador</button>
            } @else {
              <button matButton="outlined" type="button" (click)="operacoes.notificar(item)">Reenviar aviso</button>
              <button matButton="filled" type="button" (click)="operacoes.confirmarRetirada(item)">
                Confirmar retirada
              </button>
            }
          }
        }
      </ng-container>
    </app-titulo>

    @if (entrega(); as item) {
      @if (item.autorizada) {
        <section class="es-card es-painel">
          <h2>Portaria · {{ item.nomeCondominio }}</h2>
          <p>Apresente documento com foto até {{ item.validade | date: formatoDaHora }}.</p>
          <app-tiquete-de-retirada [codigo]="item.codigoRetirada" />
        </section>
      } @else {
        <div class="es-card grade">
          <section>
            <div class="situacao">
              <app-embalagem [descricao]="item.descricao" />
              <app-badge-status
                [texto]="item.status"
                [tom]="badge[item.status].tom"
                [icone]="badge[item.status].icone"
              />
              @if (item.status !== Status.Retirada) {
                <app-tempo-de-espera [entrega]="item" />
              }
            </div>

            @if (ehMorador && item.status !== Status.Retirada) {
              <app-tiquete-de-retirada [codigo]="item.codigoRetirada" />
              @if (item.condominioId) {
                <app-autorizacoes [entrega]="item" (mudou)="consulta.reload()" />
              }
            }

            <dl class="es-dados">
              <div appCampoFixo rotulo="Morador" [valor]="item.nomeMorador"></div>
              <div appCampoFixo rotulo="Portaria" [valor]="item.nomeCondominio"></div>
              @if (!item.unidadeOrigemId || item.condominioOrigem !== item.nomeCondominio) {
                <div
                  appCampoFixo
                  rotulo="No recebimento"
                  [valor]="item.condominioOrigem || 'Endereço no recebimento não registrado'"
                ></div>
              }
              <div appCampoFixo rotulo="Transportadora" [valor]="item.nomeTransportadora"></div>
              <div appCampoFixo rotulo="Recebimento" [valor]="formatar(item.dataRecebimento)"></div>
              @if (item.observacoes) {
                <div appCampoFixo class="observacoes" rotulo="Observações" [valor]="item.observacoes"></div>
              }
            </dl>
          </section>

          <section>
            <h2 class="es-secao-titulo">Linha do tempo</h2>
            <ol>
              <li class="feita">
                <strong>Recebida na portaria</strong>
                <span>{{ formatar(item.dataRecebimento) }}</span>
                <span
                  >Registrada por {{ item.nomeFuncionario }} em {{ item.dataHoraRegistro | date: formatoDaHora }}</span
                >
              </li>
              @for (evento of eventos(); track $index) {
                @if (evento.aviso; as aviso) {
                  <li [class.feita]="aviso.enviado" [class.falha]="aviso.enviado === false">
                    <strong>{{ tituloDoAviso(aviso) }}</strong>
                    <span>{{ aviso.instante | date: formatoDaHora }}</span>
                    @if (aviso.enviado) {
                      <span>Aviso enviado para {{ item.emailMorador }}</span>
                    } @else if (!ehMorador && item.status !== Status.Retirada && $last) {
                      <span>Confira o e-mail do morador antes de tentar novamente.</span>
                    }
                  </li>
                } @else {
                  <li class="feita">
                    <strong>{{ evento.titulo }}</strong><span>{{ evento.instante | date: formatoDaHora }}</span>
                  </li>
                }
              }
              @if (!item.historicoAvisos?.length && !item.dataNotificacao) {
                <li>
                  <strong>{{ item.dataRetirada ? 'Sem aviso por e-mail' : 'Aviso ainda não enviado' }}</strong>
                </li>
              }
              @if (!ehMorador && item.previsaoLembrete) {
                <li>
                  <strong>Lembrete automático previsto</strong>
                  <span>{{ item.previsaoLembrete | date: formatoDaHora }}</span>
                  <span>O envio é cancelado se a encomenda for retirada.</span>
                </li>
              }
              <li [class.feita]="item.dataRetirada">
                @if (item.dataRetirada) {
                  <strong>Entrega retirada</strong>
                  <span>{{ item.dataRetirada | date: formatoDaHora }}</span>
                  <span>Retirada por {{ item.retiradoPor || item.nomeMorador }}</span>
                  @if (item.documentoConferido) {
                    <span>Documento com foto conferido</span>
                  }
                  @if (item.motivoSemCodigo) {
                    <span>Sem código · {{ item.motivoSemCodigo }}</span>
                  }
                  @if (item.nomeFuncionarioRetirada) {
                    <span>Entregue por {{ item.nomeFuncionarioRetirada }}</span>
                  }
                } @else {
                  <strong>Aguardando retirada</strong>
                }
              </li>
            </ol>
          </section>
        </div>
      }
    } @else {
      <section class="es-card">
        <app-esqueleto-lista />
      </section>
    }
  `,
  styles: `
    .grade {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);

      > section {
        padding: 28px;
      }

      > section + section {
        border-left: 1px solid var(--es-border);
      }
    }

    .situacao {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      margin-bottom: 24px;
    }

    app-tiquete-de-retirada {
      margin-bottom: 28px;
    }

    app-autorizacoes {
      display: block;
      margin-bottom: 24px;
    }
    .observacoes {
      grid-column: 1 / -1;
    }

    ol {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 0 0 24px 28px;
      color: var(--es-text-muted);
      font-size: var(--es-texto-sm);
      overflow-wrap: anywhere;

      &::before {
        content: '';
        position: absolute;
        top: 3px;
        left: 0;
        box-sizing: border-box;
        width: 14px;
        height: 14px;
        border: 2px solid var(--es-border-strong);
        border-radius: 50%;
        background: var(--es-bg-surface);
      }

      &:not(:last-child)::after {
        content: '';
        position: absolute;
        top: 21px;
        bottom: 1px;
        left: 6px;
        width: 2px;
        background: var(--es-border);
      }

      &:last-child {
        padding-bottom: 0;
      }

      strong {
        font-size: var(--es-texto-md);
        font-weight: 600;
      }
    }

    .falha {
      color: var(--es-danger);

      &::before {
        border-color: currentColor;
      }
    }

    .feita {
      &::before {
        border-color: var(--es-placa-bg);
        background: var(--es-placa-bg);
      }

      strong {
        color: var(--es-text);
      }
    }

    @media (max-width: 900px) {
      .grade {
        grid-template-columns: minmax(0, 1fr);

        > section {
          padding: 20px;
        }

        > section + section {
          border-top: 1px solid var(--es-border);
          border-left: 0;
        }
      }
    }
  `,
  imports: [
    Embalagem,
    Autorizacoes,
    BadgeStatus,
    CampoFixo,
    DatePipe,
    EsqueletoLista,
    MatButton,
    PlacaDaUnidade,
    RouterLink,
    TempoDeEspera,
    TiqueteDeRetirada,
    Titulo
  ]
})
export class DetalhesDaEntrega {
  readonly id = input(null, { transform: lerId });

  private readonly avisos = inject(Avisos);
  private readonly router = inject(Router);

  protected readonly eventos = computed(() => {
    const item = this.entrega();
    const lista: { instante: string; titulo?: string; aviso?: AvisoEntrega }[] = (item?.correcoes ?? []).map(
      instante => ({ instante, titulo: 'Destinatário corrigido' })
    );
    for (const aviso of item?.historicoAvisos ?? []) lista.push({ instante: aviso.instante, aviso });
    if (!item?.historicoAvisos?.length && item?.dataNotificacao)
      lista.push({ instante: item.dataNotificacao, titulo: 'Morador notificado' });
    return lista.sort((a, b) => Date.parse(a.instante) - Date.parse(b.instante));
  });

  protected tituloDoAviso(aviso: AvisoEntrega): string {
    const lembrete = aviso.tipo === 'Lembrete';
    if (aviso.enviado === null) return lembrete ? 'Lembrete sem confirmação' : 'Aviso sem confirmação';
    if (!aviso.enviado) return lembrete ? 'Falha no lembrete automático' : 'Falha no envio do aviso';
    if (lembrete) return 'Lembrete automático enviado';
    return aviso.tipo === 'Reenvio' ? 'Aviso reenviado' : 'Morador notificado';
  }

  protected readonly Status = StatusDaEntrega;
  protected readonly badge = BADGE_STATUS_ENTREGA;
  protected readonly formatar = formatarData;
  protected readonly formatoDaHora = "dd/MM/yyyy 'às' HH:mm";
  private readonly origem = this.router.currentNavigation()?.previousNavigation?.finalUrl;
  private readonly caminho = this.origem?.toString().split('?')[0] ?? '';
  protected readonly destino = /^\/(inicio|condominios\/\d+\/mapa|entregas)$/.test(this.caminho)
    ? this.caminho
    : '/entregas';
  protected readonly parametrosDeVolta = this.destino === this.caminho ? (this.origem?.queryParams ?? null) : null;
  protected readonly ehMorador = inject(Sessao).possuiPerfil(Perfil.Morador);

  protected readonly consulta = inject(EntregasApi).obterPorId(this.id);
  protected readonly operacoes = criarOperacoesDaEntrega(this.consulta);
  protected readonly entrega = computed(() => (this.consulta.hasValue() ? (this.consulta.value() as Entrega) : null));

  constructor() {
    effect(() => {
      const erro = this.consulta.error();
      if (!erro) return;
      this.avisos.erro(erro);
      this.router.navigate([this.destino], { queryParams: this.parametrosDeVolta });
    });
  }
}
