import { Component, computed, inject, input } from '@angular/core';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { CondominiosApi } from '@app/features/condominios';
import {
  avisarAcessoNaoEnviado,
  CamposDePessoa,
  Pessoa,
  PESSOA_VAZIA,
  ReenviarAcesso,
  regrasDePessoa
} from '@app/features/pessoas';
import { UnidadesApi } from '@app/features/unidades';
import { CampoDeSelecao } from '@app/shared/formulario/campo-de-selecao';
import { CampoNumerico } from '@app/shared/formulario/campo-numerico';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { inteiroEntre, obrigatorio } from '@app/shared/validacao/regras';
import { MoradoresApi } from './moradores-api';

interface FormularioDeMorador {
  pessoa: Pessoa;
  condominioId: number | null;
  unidadeId: number | null;
  ramal: number | null;
}

@Component({
  selector: 'app-cadastro-de-morador',
  template: `
    <app-moldura-de-formulario icone="people" [tela]="cadastro">
      @if (id(); as id) {
        <app-reenviar-acesso acoes cadastro="moradores" [id]="id" />
      }

      <h2>Informações do Morador</h2>
      <app-campos-de-pessoa [campos]="formulario.pessoa" />

      <h2>Moradia</h2>
      <div class="campos">
        <app-campo-de-selecao
          rotulo="Condomínio"
          icone="business"
          [opcoes]="condominios()"
          [campo]="formulario.condominioId"
          (escolhida)="limparUnidade()"
        />
        <app-campo-de-selecao rotulo="Unidade" icone="home" [opcoes]="unidades()" [campo]="formulario.unidadeId" />
        <app-campo-numerico rotulo="Ramal" icone="phone_in_talk" [campo]="formulario.ramal" />
      </div>
    </app-moldura-de-formulario>
  `,
  imports: [CampoDeSelecao, CampoNumerico, CamposDePessoa, MolduraDeFormulario, ReenviarAcesso]
})
export class CadastroDeMorador {
  readonly id = input(null, { transform: lerId });

  readonly cadastro = criarCadastro({
    api: inject(MoradoresApi),
    id: this.id,
    rotaDaLista: '/moradores',
    tituloDeCriacao: 'Novo Morador',
    valoresIniciais: { pessoa: PESSOA_VAZIA, condominioId: null, unidadeId: null, ramal: null } as FormularioDeMorador,
    regras: campos => {
      regrasDePessoa(campos.pessoa);
      obrigatorio(campos.condominioId);
      obrigatorio(campos.unidadeId);
      inteiroEntre(campos.ramal, 1, 9999);
    },
    paraFormulario: ({ pessoa, condominioId, unidadeId, ramal }) => ({ pessoa, condominioId, unidadeId, ramal }),
    paraApi: ({ pessoa, condominioId, unidadeId, ramal }) => ({
      pessoa,
      condominioId: condominioId!,
      unidadeId: unidadeId!,
      ramal: ramal!
    }),
    descrever: ({ pessoa }) => pessoa.nome,
    aoSalvar: avisarAcessoNaoEnviado()
  });

  protected readonly formulario = this.cadastro.formulario;

  private readonly consultaDeCondominios = inject(CondominiosApi).obterTodos();
  private readonly consultaDeUnidades = inject(UnidadesApi).obterPorCondominio(() =>
    this.formulario.condominioId().value()
  );

  protected readonly condominios = computed(() =>
    itensDe(this.consultaDeCondominios).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );
  protected readonly unidades = computed(() =>
    itensDe(this.consultaDeUnidades).map(({ id, descricaoUnidade }) => ({ valor: id, texto: descricaoUnidade }))
  );

  constructor() {
    avisarFalhas(this.consultaDeCondominios, this.consultaDeUnidades);
  }

  /** A unidade escolhida é do condomínio anterior. */
  protected limparUnidade(): void {
    this.formulario.unidadeId().reset(null);
  }
}
