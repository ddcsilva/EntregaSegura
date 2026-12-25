import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Transportadora } from './transportadora.model';
import { TransportadorasApi } from './transportadoras-api';
import { FormularioBase } from '@app/core/cadastro/formulario-base';
import { ValidadorCampos } from '@app/shared/formulario/validador-campos';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  selector: 'app-detalhes-transportadora',
  templateUrl: './cadastro-de-transportadora.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MolduraDeFormulario,
    MatFormField,
    MatLabel,
    MatInput,
    MatIcon,
    MatSuffix,
    MatError,
    NgxMaskDirective
  ]
})
export class CadastroDeTransportadora extends FormularioBase<Transportadora> {
  public readonly rotaDaLista = '/transportadoras';

  protected readonly tituloDeCriacao = 'Nova Transportadora';
  protected readonly service = inject(TransportadorasApi);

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
