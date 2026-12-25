import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Transportadora } from '@app/models/transportadora.model';
import { TransportadoraService } from '@app/services/transportadora.service';
import { FormularioBaseComponent } from '@app/shared/components/formulario-base.component';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { MolduraFormularioComponent } from '../../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
    selector: 'app-detalhes-transportadora',
    templateUrl: './detalhes-transportadora.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatFormField, MatLabel, MatInput, MatIcon, MatSuffix, MatError, NgxMaskDirective]
})
export class DetalhesTransportadoraComponent extends FormularioBaseComponent<Transportadora> {
  public readonly rotaDaLista = '/transportadoras';

  protected readonly tituloDeCriacao = 'Nova Transportadora';
  protected readonly service = inject(TransportadoraService);

  protected criarFormulario(): FormGroup {
    return this.formBuilder.group({
      nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      cnpj: ['', ValidadorCampos.cnpj],
      email: ['', [Validators.email, Validators.maxLength(100)]],
      telefone: ['', ValidadorCampos.telefone]
    });
  }

  protected descrever(transportadora: Transportadora): string {
    return transportadora.nome;
  }
}
