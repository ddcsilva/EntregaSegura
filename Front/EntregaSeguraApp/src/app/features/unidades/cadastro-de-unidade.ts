import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Condominio } from '@app/features/condominios';
import { Unidade } from './unidade.model';
import { CondominiosApi } from '@app/features/condominios';
import { UnidadesApi } from './unidades-api';
import { FormularioBase } from '@app/core/cadastro/formulario-base';
import { LIMITES_DO_CONDOMINIO } from '@app/features/condominios';
import { ValidadorCampos } from '@app/shared/formulario/validador-campos';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-detalhes-unidade',
  templateUrl: './cadastro-de-unidade.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MolduraDeFormulario,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatIcon,
    MatSuffix,
    MatError,
    MatInput
  ]
})
export class CadastroDeUnidade extends FormularioBase<Unidade> implements OnInit {
  public readonly rotaDaLista = '/unidades';
  public condominios: Condominio[] = [];

  protected readonly tituloDeCriacao = 'Nova Unidade';
  protected readonly service = inject(UnidadesApi);
  private readonly condominioService = inject(CondominiosApi);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => (this.condominios = condominios));
  }

  protected criarFormulario(): FormGroup {
    const { blocos, andares, unidadesPorAndar } = LIMITES_DO_CONDOMINIO;

    return this.formBuilder.group({
      condominioId: ['', Validators.required],
      bloco: ['', [Validators.required, ValidadorCampos.inteiroEntre(1, blocos)]],
      andar: ['', [Validators.required, ValidadorCampos.inteiroEntre(1, andares)]],
      numero: ['', [Validators.required, ValidadorCampos.inteiroEntre(1, unidadesPorAndar)]]
    });
  }

  protected descrever(unidade: Unidade): string {
    return unidade.descricaoUnidade;
  }
}
