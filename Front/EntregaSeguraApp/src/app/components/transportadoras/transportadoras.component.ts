import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Transportadora } from '@app/models/transportadora.model';
import { TransportadoraService } from '@app/services/transportadora.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';

@Component({
    selector: 'app-transportadoras',
    templateUrl: './transportadoras.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TransportadorasComponent extends ListaBaseComponent<Transportadora> {
  public readonly colunas = ['nome', 'telefone', 'cnpj', 'email', 'acoes'];

  protected readonly service = inject(TransportadoraService);

  protected descrever(transportadora: Transportadora): string {
    return `a transportadora ${transportadora.nome}`;
  }
}
