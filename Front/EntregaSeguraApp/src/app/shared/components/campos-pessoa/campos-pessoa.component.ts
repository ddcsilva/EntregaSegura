import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { obterMensagemDeErro } from '../../helpers/mensagem-de-erro';

@Component({
    selector: 'app-campos-pessoa',
    templateUrl: './campos-pessoa.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CamposPessoaComponent {
  @Input() grupo!: FormGroup;

  public erroDe(campo: string): string {
    return obterMensagemDeErro(this.grupo.get(campo));
  }
}
