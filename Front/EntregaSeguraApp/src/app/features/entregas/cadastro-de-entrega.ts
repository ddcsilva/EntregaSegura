import { Component, computed, inject, input } from '@angular/core';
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
import { PlacaDaUnidade } from '@app/shared/placa-da-unidade/placa-da-unidade';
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
    <app-moldura-de-formulario [tela]="cadastro">
      <section class="es-secao">
        <h2 class="es-secao-titulo">Destino e transportadora</h2>
        <div class="es-campos">
          <div>
            <app-campo-autocomplete
              rotulo="Morador"
              placeholder="Buscar por nome ou unidade…"
              [opcoes]="moradores()"
              [campo]="formulario.moradorId"
            />
            @if (unidade(); as unidade) {
              <app-placa-da-unidade class="placa" [unidade]="unidade" />
            }
          </div>
          <app-campo-autocomplete
            rotulo="Transportadora"
            placeholder="Buscar transportadora…"
            [opcoes]="transportadoras()"
            [campo]="formulario.transportadoraId"
          />
        </div>
      </section>
      <section class="es-secao">
        <h2 class="es-secao-titulo">Dados da encomenda</h2>
        <div class="es-campos">
          <app-campo-de-texto class="es-col-8" rotulo="Descrição" [campo]="formulario.descricao" />
          <app-campo-de-data class="es-col-4" rotulo="Data de recebimento" [campo]="formulario.dataRecebimento" />
          <app-campo-de-texto
            class="es-col-12"
            rotulo="Observações (opcional)"
            multiline
            [linhas]="2"
            dica="Por exemplo: caixa amassada, perecível."
            [campo]="formulario.observacoes"
          />
        </div>
      </section>

      @if (cadastro.novo()) {
        <mat-checkbox class="avisar" [formField]="formulario.notificarAoCriar">
          Notificar morador por e-mail ao salvar, com o código de retirada
        </mat-checkbox>
      }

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
    .placa {
      margin-top: 10px;
    }

    .avisar {
      margin: 12px 0 0 -8px;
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
    PlacaDaUnidade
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

  private readonly consultaDeMoradores = inject(MoradoresApi).obterResumo();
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
  protected readonly unidade = computed(
    () => this.moradores().find(({ valor }) => valor === this.formulario.moradorId().value())?.subtitulo
  );
  protected readonly transportadoras = computed(() =>
    itensDe(this.consultaDeTransportadoras).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeMoradores, this.consultaDeTransportadoras);
  }
}
