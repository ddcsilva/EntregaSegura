import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Transportadora } from '@app/models/transportadora.model';
import { TransportadoraService } from '@app/services/transportadora.service';
import { FormularioBaseComponent } from '@app/shared/components/formulario-base.component';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';

@Component({
    selector: 'app-detalhes-transportadora',
    templateUrl: './detalhes-transportadora.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
