import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { obterMensagemDeErro } from '@app/shared/formulario/mensagem-de-erro';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
  selector: 'app-campos-pessoa',
  templateUrl: './campos-de-pessoa.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatIcon,
    MatSuffix,
    MatError,
    NgxMaskDirective
  ]
})
export class CamposDePessoa {
  readonly grupo = input.required<FormGroup>();

  public erroDe(campo: string): string {
    return obterMensagemDeErro(this.grupo().get(campo));
  }
}
