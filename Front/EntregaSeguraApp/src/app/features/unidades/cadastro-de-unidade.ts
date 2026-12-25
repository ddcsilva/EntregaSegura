import { Component, computed, inject, input } from '@angular/core';
import { avisarFalhas, itensDe } from '@app/core/api/recursos';
import { criarCadastro, lerId } from '@app/core/cadastro/cadastro';
import { CondominiosApi, LIMITES_DO_CONDOMINIO } from '@app/features/condominios';
import { CampoDeSelecao } from '@app/shared/formulario/campo-de-selecao';
import { CampoNumerico } from '@app/shared/formulario/campo-numerico';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { inteiroEntre, obrigatorio } from '@app/shared/validacao/regras';
import { UnidadesApi } from './unidades-api';

interface FormularioDeUnidade {
  condominioId: number | null;
  bloco: number | null;
  andar: number | null;
  numero: number | null;
}

@Component({
  selector: 'app-cadastro-de-unidade',
  template: `
    <app-moldura-de-formulario icone="home" [tela]="cadastro">
      <h2>Informações da Unidade</h2>

      <div class="campos">
        <app-campo-de-selecao
          rotulo="Condomínio"
          icone="business"
          [opcoes]="condominios()"
          [campo]="formulario.condominioId"
        />
        <app-campo-numerico rotulo="Bloco" icone="view_quilt" [campo]="formulario.bloco" />
        <app-campo-numerico rotulo="Andar" icone="stairs" [campo]="formulario.andar" />
        <app-campo-numerico rotulo="Número" icone="filter_1" [campo]="formulario.numero" />
      </div>
    </app-moldura-de-formulario>
  `,
  imports: [CampoDeSelecao, CampoNumerico, MolduraDeFormulario]
})
export class CadastroDeUnidade {
  readonly id = input(null, { transform: lerId });

  readonly cadastro = criarCadastro({
    api: inject(UnidadesApi),
    id: this.id,
    rotaDaLista: '/unidades',
    tituloDeCriacao: 'Nova Unidade',
    valoresIniciais: { condominioId: null, bloco: null, andar: null, numero: null } as FormularioDeUnidade,
    regras: campos => {
      obrigatorio(campos.condominioId);
      inteiroEntre(campos.bloco, 1, LIMITES_DO_CONDOMINIO.blocos);
      inteiroEntre(campos.andar, 1, LIMITES_DO_CONDOMINIO.andares);
      inteiroEntre(campos.numero, 1, LIMITES_DO_CONDOMINIO.unidadesPorAndar);
    },
    paraFormulario: ({ condominioId, bloco, andar, numero }) => ({ condominioId, bloco, andar, numero }),
    paraApi: ({ condominioId, bloco, andar, numero }) => ({
      condominioId: condominioId!,
      bloco: bloco!,
      andar: andar!,
      numero: numero!
    }),
    descrever: unidade => unidade.descricaoUnidade
  });

  private readonly consultaDeCondominios = inject(CondominiosApi).obterTodos();

  protected readonly formulario = this.cadastro.formulario;
  protected readonly condominios = computed(() =>
    itensDe(this.consultaDeCondominios).map(({ id, nome }) => ({ valor: id, texto: nome }))
  );

  constructor() {
    avisarFalhas(this.consultaDeCondominios);
  }
}
