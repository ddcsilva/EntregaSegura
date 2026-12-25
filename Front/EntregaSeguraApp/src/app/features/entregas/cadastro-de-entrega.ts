import { DatePipe } from '@angular/common';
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
    <app-moldura-de-formulario
      [tela]="cadastro"
      [subtitulo]="cadastro.novo() ? 'Registre o pacote recebido e avise o morador em uma única etapa.' : ''"
    >
      <div class="es-secao">
        <h2 class="es-secao-titulo">Informações da Entrega</h2>
        <div class="es-campos">
          <app-campo-autocomplete
            rotulo="Transportadora"
            placeholder="Buscar transportadora…"
            [opcoes]="transportadoras()"
            [campo]="formulario.transportadoraId"
          />
          <app-campo-autocomplete
            rotulo="Morador"
            placeholder="Buscar por nome ou unidade…"
            [opcoes]="moradores()"
            [campo]="formulario.moradorId"
          />
          <app-campo-de-texto rotulo="Descrição" [campo]="formulario.descricao" />
          <app-campo-de-data rotulo="Data de Recebimento" [campo]="formulario.dataRecebimento" />
          <div class="es-campo-largo">
            <app-campo-de-texto
              rotulo="Observações (opcional)"
              multiline
              [linhas]="2"
              dica="Ex.: caixa amassada, perecível, entregue com aviso de recebimento."
              [campo]="formulario.observacoes"
            />
          </div>
        </div>

        @if (cadastro.novo()) {
          <div class="notificar-opcao">
            <mat-checkbox [formField]="formulario.notificarAoCriar">
              Notificar morador por e-mail ao salvar (envia o código de retirada)
            </mat-checkbox>
          </div>
        }
      </div>

      @if (cadastro.registro(); as entrega) {
        <div class="es-secao">
          <h2 class="es-secao-titulo">Rastreamento</h2>
          <div class="es-campos">
            <app-campo-fixo rotulo="Status" icone="done" [valor]="entrega.status" />
            <app-campo-fixo rotulo="Recebida por" icone="badge" [valor]="entrega.nomeFuncionario" />
            @if (entrega.dataRetirada | date: 'dd/MM/yyyy HH:mm'; as dataRetirada) {
              <app-campo-fixo rotulo="Data de Retirada" icone="event_available" [valor]="dataRetirada" />
            }
          </div>
        </div>
      }
    </app-moldura-de-formulario>
  `,
  styles: `
    .notificar-opcao {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: var(--es-radius-md);
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border);
    }
  `,
  imports: [
    CampoAutocomplete,
    CampoDeData,
    CampoDeTexto,
    CampoFixo,
    DatePipe,
    FormField,
    MatCheckbox,
    MolduraDeFormulario
  ]
})
export class CadastroDeEntrega {
  readonly id = input(null, { transform: lerId });

  private readonly avisos = inject(Avisos);

  readonly cadastro = criarCadastro({
    api: inject(EntregasApi),
    id: this.id,
    rotaDaLista: '/entregas',
    tituloDeCriacao: 'Nova Entrega',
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
  protected readonly moradores = computed(() =>
    itensDe(this.consultaDeMoradores).map(({ id, nome, descricaoUnidade }) => ({
      valor: id,
      texto: nome,
      subtitulo: descricaoUnidade
    }))
  );
  protected readonly transportadoras = computed(() =>
    itensDe(this.consultaDeTransportadoras).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeMoradores, this.consultaDeTransportadoras);
  }
}
