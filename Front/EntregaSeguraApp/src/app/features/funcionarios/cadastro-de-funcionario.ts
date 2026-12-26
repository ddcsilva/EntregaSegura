import { Component, computed, effect, inject, input } from '@angular/core';
import { minDate } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
import { CondominiosApi } from '@app/features/condominios';
import {
  avisarAcessoNaoEnviado,
  CamposDePessoa,
  Pessoa,
  PESSOA_VAZIA,
  criarReenvioDeAcesso,
  regrasDePessoa
} from '@app/features/pessoas';
import { deDataIso, paraDataIso } from '@app/shared/datas/datas';
import { CampoDeData } from '@app/shared/formulario/campo-de-data';
import { CampoDeSelecao } from '@app/shared/formulario/campo-de-selecao';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { naoFutura, obrigatorio } from '@app/shared/validacao/regras';
import { Cargo, NOME_DO_CARGO } from './cargo';
import { FuncionariosApi } from './funcionarios-api';

interface FormularioDeFuncionario {
  pessoa: Pessoa;
  condominioId: number | null;
  cargo: Cargo | null;
  dataAdmissao: Date | null;
  dataDemissao: Date | null;
}

@Component({
  selector: 'app-cadastro-de-funcionario',
  template: `
    <app-moldura-de-formulario
      [tela]="cadastro"
      [acao]="cadastro.novo() ? 'Cadastrar funcionário' : 'Salvar alterações'"
    >
      <ng-container ngProjectAs="[acoes]">
        @if (cadastro.registro(); as funcionario) {
          <button matButton="outlined" type="button" (click)="reenviarAcesso(funcionario.id, funcionario.pessoa.nome)">
            Reenviar acesso
          </button>
        }
      </ng-container>

      <div class="es-secao">
        <h2 class="es-secao-titulo">Dados pessoais</h2>
        <app-campos-de-pessoa [campos]="formulario.pessoa" />
      </div>

      <div class="es-secao">
        <h2 class="es-secao-titulo">Contrato</h2>
        <div class="es-campos">
          <app-campo-de-selecao
            [class]="largura()"
            rotulo="Condomínio"
            [opcoes]="condominios()"
            [campo]="formulario.condominioId"
          />
          <app-campo-de-selecao [class]="largura()" rotulo="Cargo" [opcoes]="cargos" [campo]="formulario.cargo" />
          <app-campo-de-data [class]="largura()" rotulo="Data de admissão" [campo]="formulario.dataAdmissao" />
          @if (!cadastro.novo()) {
            <app-campo-de-data rotulo="Data de demissão" [campo]="formulario.dataDemissao" />
          }
        </div>
      </div>
    </app-moldura-de-formulario>
  `,
  imports: [CampoDeData, CampoDeSelecao, CamposDePessoa, MolduraDeFormulario, MatButton]
})
export class CadastroDeFuncionario {
  readonly id = input(null, { transform: lerId });

  private readonly ehSindico = inject(Sessao).possuiPerfil(Perfil.Sindico);

  readonly cadastro = criarCadastro({
    api: inject(FuncionariosApi),
    id: this.id,
    rotaDaLista: '/funcionarios',
    tituloDeCriacao: 'Novo funcionário',
    valoresIniciais: {
      pessoa: PESSOA_VAZIA,
      condominioId: null,
      cargo: null,
      dataAdmissao: null,
      dataDemissao: null
    } as FormularioDeFuncionario,
    regras: campos => {
      regrasDePessoa(campos.pessoa);
      obrigatorio(campos.condominioId);
      obrigatorio(campos.cargo);
      obrigatorio(campos.dataAdmissao);
      naoFutura(campos.dataAdmissao);
      naoFutura(campos.dataDemissao);
      minDate(campos.dataDemissao, ({ valueOf }) => valueOf(campos.dataAdmissao) ?? undefined, {
        message: 'A demissão não pode ser anterior à admissão.'
      });
    },
    paraFormulario: ({ pessoa, condominioId, cargo, dataAdmissao, dataDemissao }) => ({
      pessoa,
      condominioId,
      cargo,
      dataAdmissao: deDataIso(dataAdmissao),
      dataDemissao: dataDemissao === null ? null : deDataIso(dataDemissao)
    }),
    paraApi: ({ pessoa, condominioId, cargo, dataAdmissao, dataDemissao }) => ({
      pessoa,
      condominioId: condominioId!,
      cargo: cargo!,
      dataAdmissao: paraDataIso(dataAdmissao!),
      dataDemissao: dataDemissao && paraDataIso(dataDemissao)
    }),
    descrever: ({ pessoa }) => pessoa.nome,
    aoSalvar: avisarAcessoNaoEnviado()
  });

  private readonly consultaDeCondominios = inject(CondominiosApi).obterTodos();

  protected readonly reenviarAcesso = criarReenvioDeAcesso('funcionarios');
  /** São três campos ao criar e quatro ao editar, que também tem a demissão. */
  protected readonly largura = computed(() => (this.cadastro.novo() ? 'es-col-4' : ''));
  protected readonly formulario = this.cadastro.formulario;
  protected readonly cargos = Object.values(Cargo)
    .filter(cargo => !this.ehSindico || cargo !== Cargo.Sindico)
    .map(cargo => ({ valor: cargo, texto: NOME_DO_CARGO[cargo] }));
  protected readonly condominios = computed(() =>
    itensDe(this.consultaDeCondominios).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeCondominios);

    effect(() => {
      const lista = this.condominios();
      if (this.cadastro.novo() && lista.length === 1 && this.formulario.condominioId().value() === null) {
        this.formulario.condominioId().value.set(lista[0].valor);
      }
    });
  }
}
