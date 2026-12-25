import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Condominio } from '@app/models/condominio.model';
import { Unidade } from '@app/models/unidade.model';
import { CondominioService } from '@app/services/condominio.service';
import { UnidadeService } from '@app/services/unidade.service';
import { FormularioBaseComponent } from '@app/shared/components/formulario-base.component';
import { LIMITES_DO_CONDOMINIO } from '@app/shared/config/limites-do-condominio';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { MolduraFormularioComponent } from '../../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-detalhes-unidade',
    templateUrl: './detalhes-unidade.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatFormField, MatLabel, MatSelect, MatOption, MatIcon, MatSuffix, MatError, MatInput]
})
export class DetalhesUnidadeComponent extends FormularioBaseComponent<Unidade> implements OnInit {
  public readonly rotaDaLista = '/unidades';
  public condominios: Condominio[] = [];

  protected readonly tituloDeCriacao = 'Nova Unidade';
  protected readonly service = inject(UnidadeService);
  private readonly condominioService = inject(CondominioService);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => this.condominios = condominios);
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
