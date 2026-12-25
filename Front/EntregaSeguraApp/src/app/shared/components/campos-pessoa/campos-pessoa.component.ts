import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { obterMensagemDeErro } from '../../helpers/mensagem-de-erro';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';

@Component({
    selector: 'app-campos-pessoa',
    templateUrl: './campos-pessoa.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, MatIcon, MatSuffix, MatError, NgxMaskDirective]
})
export class CamposPessoaComponent {
  readonly grupo = input.required<FormGroup>();

  public erroDe(campo: string): string {
    return obterMensagemDeErro(this.grupo().get(campo));
  }
}
