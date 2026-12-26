import { EscolhaDeUnidade } from './escolha-de-unidade';
import { ActivatedRoute } from '@angular/router';
import { Component, computed, effect, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { CondominiosApi } from '@app/features/condominios';
import {
  avisarAcessoNaoEnviado,
  CamposDePessoa,
  Pessoa,
  PESSOA_VAZIA,
  criarReenvioDeAcesso,
  regrasDePessoa
} from '@app/features/pessoas';
import { UnidadesApi } from '@app/features/unidades';
import { CampoAutocomplete } from '@app/shared/formulario/campo-autocomplete';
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
    <app-moldura-de-formulario [tela]="cadastro" [acao]="cadastro.novo() ? 'Cadastrar morador' : 'Salvar alterações'">
      <ng-container ngProjectAs="[acoes]">
        @if (cadastro.registro(); as morador) {
          <button matButton="outlined" type="button" (click)="reenviarAcesso(morador.id, morador.pessoa.nome)">
            Reenviar acesso
          </button>
        }
      </ng-container>

      <div class="es-secao">
        <h2 class="es-secao-titulo">Dados pessoais</h2>
        <app-campos-de-pessoa [campos]="formulario.pessoa" />
      </div>

      <div class="es-secao">
        <h2 class="es-secao-titulo">Moradia</h2>
        @if (cadastro.registro(); as m) {
          @if (m.unidadeId !== formulario.unidadeId().value()) {
            <p role="status" class="es-muted">
              As encomendas já recebidas continuam na portaria de origem. O novo endereço vale para as próximas
              entregas.
            </p>
          }
        }
        <div class="moradia" [class.com-mapa]="locais().length">
          <div class="es-campos">
            <app-campo-de-selecao
              class="es-col-12"
              rotulo="Condomínio"
              [opcoes]="condominios()"
              [campo]="formulario.condominioId"
              (escolhida)="limparUnidade()"
            />
            <app-campo-autocomplete
              class="es-col-12"
              rotulo="Unidade"
              placeholder="Buscar bloco, andar ou número…"
              [opcoes]="unidades()"
              [campo]="formulario.unidadeId"
            />
            <app-campo-numerico class="es-col-12" rotulo="Ramal" [campo]="formulario.ramal" />
          </div>
          @if (locais().length) {
            <app-escolha-de-unidade
              class="es-revelar"
              [unidades]="locais()"
              [atual]="formulario.unidadeId().value()"
              (escolher)="escolher($event)"
            />
          } @else if (consultaDeUnidades.hasValue() && !consultaDeUnidades.isLoading()) {
            <p role="status">Nenhuma unidade cadastrada neste condomínio.</p>
          } @else if (consultaDeUnidades.error()) {
            <button matButton type="button" (click)="consultaDeUnidades.reload()">Recarregar unidades</button>
          }
        </div>
      </div>
    </app-moldura-de-formulario>
  `,
  styles: `
    .moradia {
      display: grid;
      gap: 20px;
      align-items: start;
    }
    .moradia > * {
      min-width: 0;
    }
    @container (min-width:740px) {
      .com-mapa {
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        gap: 32px;
      }
      .moradia:not(.com-mapa) .es-campos > * {
        grid-column: span 5;
      }
      .moradia:not(.com-mapa) .es-campos > :last-child {
        grid-column: span 2;
      }
    }
  `,
  imports: [
    EscolhaDeUnidade,
    CampoAutocomplete,
    CampoDeSelecao,
    CampoNumerico,
    CamposDePessoa,
    MolduraDeFormulario,
    MatButton
  ]
})
export class CadastroDeMorador {
  private readonly origem = inject(ActivatedRoute).snapshot.queryParamMap;
  readonly id = input(null, { transform: lerId });

  readonly cadastro = criarCadastro({
    api: inject(MoradoresApi),
    id: this.id,
    rotaDaLista: '/moradores',
    tituloDeCriacao: 'Novo morador',
    valoresIniciais: {
      pessoa: PESSOA_VAZIA,
      condominioId: Number(this.origem.get('condominio')) || null,
      unidadeId: Number(this.origem.get('unidade')) || null,
      ramal: null
    } as FormularioDeMorador,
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

  protected readonly reenviarAcesso = criarReenvioDeAcesso('moradores');
  protected readonly formulario = this.cadastro.formulario;

  private readonly consultaDeCondominios = inject(CondominiosApi).obterTodos();
  protected readonly consultaDeUnidades = inject(UnidadesApi).obterPorCondominio(() =>
    this.formulario.condominioId().value()
  );

  protected readonly condominios = computed(() =>
    itensDe(this.consultaDeCondominios).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );
  protected readonly locais = computed(() =>
    itensDe(this.consultaDeUnidades).filter(u => u.condominioId === this.formulario.condominioId().value())
  );
  protected escolher(id: number | null) {
    const campo = this.formulario.unidadeId();
    if (campo.disabled()) return;
    if (id === null) campo.reset(null);
    else campo.value.set(id);
    campo.markAsDirty();
    if (id !== null) campo.markAsTouched();
  }
  protected readonly unidades = computed(() =>
    itensDe(this.consultaDeUnidades).map(({ id, descricaoUnidade }) => ({ valor: id, texto: descricaoUnidade }))
  );

  constructor() {
    avisarFalhas(this.consultaDeCondominios, this.consultaDeUnidades);

    effect(() => {
      const lista = this.condominios();
      if (this.cadastro.novo() && lista.length === 1 && this.formulario.condominioId().value() === null) {
        this.formulario.condominioId().value.set(lista[0].valor);
      }
    });
  }

  /** A unidade escolhida é do condomínio anterior. */
  protected limparUnidade(): void {
    this.formulario.unidadeId().reset(null);
  }
}
