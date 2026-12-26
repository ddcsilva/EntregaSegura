import { afterNextRender, ElementRef, Injector, Component, computed, inject, input } from '@angular/core';
import { FormField, maxLength } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { Avisos } from '@app/core/avisos/avisos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { MoradoresApi } from '@app/features/moradores';
import { TransportadorasApi } from '@app/features/transportadoras';
import { deDataIso, hoje, paraDataIso } from '@app/shared/datas/datas';
import { CampoAutocomplete } from '@app/shared/formulario/campo-autocomplete';
import { CampoDeData } from '@app/shared/formulario/campo-de-data';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { CampoFixo } from '@app/shared/formulario/campo-fixo';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatButton } from '@angular/material/button';
import { Embalagem, EMBALAGENS, tipoDeEmbalagem, trocarEmbalagem } from './embalagem';
import { imagemDoBloco } from '@app/shared/placa-da-unidade/ler-unidade';
import { naoFutura, obrigatorio, textoObrigatorio } from '@app/shared/validacao/regras';
import { EntregasApi } from './entregas-api';
import { StatusDaEntrega } from './status-da-entrega';

interface FormularioDeEntrega {
  transportadoraId: number | null;
  moradorId: number | null;
  descricao: string;
  dataRecebimento: Date | null;
  observacoes: string;
  notificarAoCriar: boolean;
}

@Component({
  selector: 'app-cadastro-de-entrega',
  template: `
    <app-moldura-de-formulario [tela]="cadastro" [acao]="cadastro.novo() ? 'Registrar entrega' : 'Salvar alterações'">
      <section class="es-secao">
        <h2 class="es-secao-titulo">Destinatário</h2>
        @if (destinatario(); as pessoa) {
          <div class="destino es-revelar">
            <img [src]="predio()" alt="" width="50" height="48" />
            <div>
              <strong>{{ pessoa.texto }}</strong>
              <p>{{ pessoa.subtitulo }}</p>
            </div>
            @if (!cadastro.somenteLeitura()) {
              <button matButton type="button" (click)="trocarMorador()">Trocar</button>
            }
          </div>
        } @else {
          <app-campo-autocomplete
            rotulo="Morador"
            placeholder="Buscar por nome ou unidade…"
            [opcoes]="moradores()"
            [campo]="formulario.moradorId"
          />
        }
      </section>
      <section class="es-secao">
        <h2 class="es-secao-titulo">Dados da encomenda</h2>
        <div class="es-campos">
          <app-campo-autocomplete
            class="es-col-8"
            rotulo="Transportadora"
            placeholder="Buscar transportadora…"
            [opcoes]="transportadoras()"
            [campo]="formulario.transportadoraId"
          />
          <app-campo-de-data class="es-col-4" rotulo="Data de recebimento" [campo]="formulario.dataRecebimento" />
          @if (!cadastro.somenteLeitura()) {
            <div class="es-col-12">
              <span class="es-rotulo">Preenchimento rápido</span>
              <div class="tipos" role="group" aria-label="Tipo de embalagem">
                @for (tipo of tipos; track tipo) {
                  <button
                    type="button"
                    class="es-escolha"
                    [attr.aria-pressed]="tipoAtual() === tipo"
                    (click)="preencher(tipo)"
                  >
                    <app-embalagem [descricao]="tipo" />{{ tipo }}
                  </button>
                }
              </div>
            </div>
          }
          <app-campo-de-texto class="es-col-12" rotulo="Descrição" [campo]="formulario.descricao" />
          <details class="es-col-12" [open]="!!cadastro.registro()?.observacoes || formulario.observacoes().invalid()">
            <summary>Observações adicionais</summary>
            <app-campo-de-texto
              rotulo="Observações (opcional)"
              multiline
              [linhas]="2"
              dica="Por exemplo, caixa amassada ou perecível."
              [campo]="formulario.observacoes"
            />
          </details>
        </div>
      </section>

      <ng-container ngProjectAs="[rodape]">
        @if (cadastro.novo()) {
          <mat-checkbox class="avisar" [formField]="formulario.notificarAoCriar">
            Notificar morador por e-mail com o código de retirada
          </mat-checkbox>
        }
      </ng-container>

      @if (cadastro.registro(); as entrega) {
        @if (entrega.moradorId !== formulario.moradorId().value()) {
          <p role="alert">
            Corrigir o destinatário cancela as autorizações e gera um novo código. Avise o novo destinatário após
            salvar.
          </p>
        }
        <div class="registro">
          <dl class="es-dados">
            <div appCampoFixo rotulo="Status" [valor]="entrega.status"></div>
            <div appCampoFixo rotulo="Recebida por" [valor]="entrega.nomeFuncionario"></div>
          </dl>
        </div>
      }
    </app-moldura-de-formulario>
  `,
  styles: `
    .destino {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: color-mix(in srgb, var(--es-primary-soft) 62%, var(--es-bg-surface));
      border: 1px solid var(--es-primary-soft);
      border-radius: 10px;
      overflow-wrap: anywhere;
    }
    .destino p {
      margin: 3px 0 0;
      font-size: var(--es-texto-md);
      color: var(--es-text-muted);
    }
    .destino button {
      margin-left: auto;
      flex-shrink: 0;
    }
    .tipos {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    summary {
      color: var(--es-primary);
      cursor: pointer;
      font-size: var(--es-texto-md);
      font-weight: 600;
      padding: 4px 0;
    }
    details[open] summary {
      margin-bottom: 12px;
    }
    @container (max-width:480px) {
      .tipos {
        gap: 6px;
      }
      .tipos button {
        flex-direction: column;
        gap: 3px;
        padding: 6px 0;
        font-size: var(--es-texto-xs);
      }
      .destino {
        gap: 6px;
        padding: 10px;
      }
      .destino img {
        width: 34px;
        height: auto;
      }
      .destino button {
        padding: 0;
        min-width: 50px;
      }
    }

    .avisar {
      margin: 0 auto 0 -8px;
      @container (max-width:710px) {
        flex-basis: 100%;
      }
    }

    .registro {
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px solid var(--es-border);
    }
  `,
  imports: [
    CampoAutocomplete,
    CampoDeData,
    CampoDeTexto,
    CampoFixo,
    FormField,
    MatCheckbox,
    MolduraDeFormulario,
    Embalagem,
    MatButton
  ]
})
export class CadastroDeEntrega {
  readonly id = input(null, { transform: lerId });

  private readonly avisos = inject(Avisos);

  readonly cadastro = criarCadastro({
    api: inject(EntregasApi),
    id: this.id,
    rotaDaLista: '/entregas',
    tituloDeCriacao: 'Nova entrega',
    valoresIniciais: {
      transportadoraId: null,
      moradorId: null,
      descricao: '',
      dataRecebimento: hoje(),
      observacoes: '',
      notificarAoCriar: true
    } as FormularioDeEntrega,
    regras: campos => {
      obrigatorio(campos.transportadoraId);
      obrigatorio(campos.moradorId);
      textoObrigatorio(campos.descricao, 100);
      obrigatorio(campos.dataRecebimento);
      naoFutura(campos.dataRecebimento);
      maxLength(campos.observacoes, 300, { message: 'Use no máximo 300 caracteres.' });
    },
    paraFormulario: ({ transportadoraId, moradorId, descricao, dataRecebimento, observacoes }) => ({
      transportadoraId,
      moradorId,
      descricao,
      dataRecebimento: deDataIso(dataRecebimento),
      observacoes: observacoes ?? '',
      notificarAoCriar: false
    }),
    paraApi: ({ transportadoraId, moradorId, descricao, dataRecebimento, observacoes, notificarAoCriar }) => ({
      transportadoraId: transportadoraId!,
      moradorId: moradorId!,
      descricao,
      dataRecebimento: paraDataIso(dataRecebimento!),
      observacoes: observacoes.trim() || null,
      notificarAoCriar
    }),
    descrever: entrega => entrega.descricao,
    bloqueado: entrega => entrega.status === StatusDaEntrega.Retirada,
    aoSalvar: (entrega, novo) => {
      if (novo && entrega.notificacaoEnviada === false) {
        this.avisos.aviso('Entrega salva, mas não foi possível enviar o e-mail. Tente notificar pela lista.');
      }
    }
  });

  private readonly consultaDeMoradores = inject(MoradoresApi).obterResumo(() =>
    this.cadastro.novo() ? null : this.cadastro.registro()?.condominioId
  );
  private readonly consultaDeTransportadoras = inject(TransportadorasApi).obterTodos();

  protected readonly formulario = this.cadastro.formulario;
  protected readonly moradores = computed(() => {
    const atual = this.cadastro.registro();
    const lista = itensDe(this.consultaDeMoradores);
    const opcoes = atual
      ? [
          { id: atual.moradorId, nome: atual.nomeMorador, descricaoUnidade: atual.descricaoUnidade },
          ...lista.filter(m => m.id !== atual.moradorId)
        ]
      : lista;
    return opcoes.map(({ id, nome, descricaoUnidade }) => ({
      valor: id,
      texto: nome,
      subtitulo: descricaoUnidade
    }));
  });
  /** Confere na hora se a encomenda vai para a porta certa. */
  protected readonly destinatario = computed(() =>
    this.moradores().find(m => m.valor === this.formulario.moradorId().value())
  );
  protected readonly predio = computed(() => imagemDoBloco(this.destinatario()?.subtitulo ?? ''));
  protected readonly tipos = EMBALAGENS;
  protected readonly tipoAtual = computed(() => tipoDeEmbalagem(this.formulario.descricao().value()));
  protected preencher(tipo: (typeof EMBALAGENS)[number]) {
    const campo = this.formulario.descricao();
    campo.value.set(trocarEmbalagem(campo.value(), tipo));
    campo.markAsDirty();
    campo.markAsTouched();
  }
  protected trocarMorador() {
    this.formulario.moradorId().value.set(null);
    this.formulario.moradorId().markAsDirty();
    afterNextRender(
      () => this.raiz.nativeElement.querySelector<HTMLInputElement>('app-campo-autocomplete input')?.focus(),
      { injector: this.injector }
    );
  }
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly transportadoras = computed(() =>
    itensDe(this.consultaDeTransportadoras).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeMoradores, this.consultaDeTransportadoras);
  }
}
