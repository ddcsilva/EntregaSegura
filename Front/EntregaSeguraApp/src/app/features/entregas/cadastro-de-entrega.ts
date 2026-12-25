import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { MoradoresApi } from '@app/features/moradores';
import { TransportadorasApi } from '@app/features/transportadoras';
import { deDataIso, hoje, paraDataIso } from '@app/shared/datas/datas';
import { CampoDeData } from '@app/shared/formulario/campo-de-data';
import { CampoDeSelecao } from '@app/shared/formulario/campo-de-selecao';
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
}

@Component({
  selector: 'app-cadastro-de-entrega',
  template: `
    <app-moldura-de-formulario icone="inventory" [tela]="cadastro">
      <h2>Informações da Entrega</h2>

      <div class="campos">
        <app-campo-de-selecao
          rotulo="Transportadora"
          icone="local_shipping"
          [opcoes]="transportadoras()"
          [campo]="formulario.transportadoraId"
        />
        <app-campo-de-selecao rotulo="Morador" icone="person" [opcoes]="moradores()" [campo]="formulario.moradorId" />
        <app-campo-de-texto rotulo="Descrição" icone="notes" [campo]="formulario.descricao" />
        <app-campo-de-data rotulo="Data de Recebimento" [campo]="formulario.dataRecebimento" />

        @if (cadastro.registro(); as entrega) {
          <app-campo-fixo rotulo="Status" icone="done" [valor]="entrega.status" />
          <app-campo-fixo rotulo="Recebida por" icone="work" [valor]="entrega.nomeFuncionario" />
          @if (entrega.dataRetirada | date: 'dd/MM/yyyy HH:mm'; as dataRetirada) {
            <app-campo-fixo rotulo="Data de Retirada" icone="event_available" [valor]="dataRetirada" />
          }
        }
      </div>
    </app-moldura-de-formulario>
  `,
  imports: [CampoDeData, CampoDeSelecao, CampoDeTexto, CampoFixo, DatePipe, MolduraDeFormulario]
})
export class CadastroDeEntrega {
  readonly id = input(null, { transform: lerId });

  readonly cadastro = criarCadastro({
    api: inject(EntregasApi),
    id: this.id,
    rotaDaLista: '/entregas',
    tituloDeCriacao: 'Nova Entrega',
    valoresIniciais: {
      transportadoraId: null,
      moradorId: null,
      descricao: '',
      dataRecebimento: hoje()
    } as FormularioDeEntrega,
    regras: campos => {
      obrigatorio(campos.transportadoraId);
      obrigatorio(campos.moradorId);
      textoObrigatorio(campos.descricao, 100);
      obrigatorio(campos.dataRecebimento);
      naoFutura(campos.dataRecebimento);
    },
    paraFormulario: ({ transportadoraId, moradorId, descricao, dataRecebimento }) => ({
      transportadoraId,
      moradorId,
      descricao,
      dataRecebimento: deDataIso(dataRecebimento)
    }),
    paraApi: ({ transportadoraId, moradorId, descricao, dataRecebimento }) => ({
      transportadoraId: transportadoraId!,
      moradorId: moradorId!,
      descricao,
      dataRecebimento: paraDataIso(dataRecebimento!)
    }),
    descrever: entrega => entrega.descricao,
    bloqueado: entrega => entrega.status === StatusDaEntrega.Retirada
  });

  private readonly consultaDeMoradores = inject(MoradoresApi).obterResumo();
  private readonly consultaDeTransportadoras = inject(TransportadorasApi).obterTodos();

  protected readonly formulario = this.cadastro.formulario;
  protected readonly moradores = computed(() =>
    itensDe(this.consultaDeMoradores).map(({ id, nome, descricaoUnidade }) => ({
      valor: id,
      texto: `${nome} (${descricaoUnidade})`
    }))
  );
  protected readonly transportadoras = computed(() =>
    itensDe(this.consultaDeTransportadoras).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeMoradores, this.consultaDeTransportadoras);
  }
}
