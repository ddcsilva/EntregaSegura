import { Component, computed, input } from '@angular/core';
import { BadgeStatus } from '@app/shared/badge-status/badge-status';
import { Entrega } from './entrega.model';
import { estaAtrasada, textoTempoEspera } from './status-da-entrega';

/** Há quanto tempo a encomenda espera na portaria, com destaque quando passa do prazo. */
@Component({
  selector: 'app-tempo-de-espera',
  template: '<app-badge-status [texto]="texto()" [tom]="atrasada() ? \'atraso\' : \'neutro\'" />',
  imports: [BadgeStatus]
})
export class TempoDeEspera {
  readonly entrega = input.required<
    Pick<Entrega, 'dataRecebimento' | 'status' | 'atrasada'> & Partial<Pick<Entrega, 'diasParaAtraso'>>
  >();

  protected readonly texto = computed(() => textoTempoEspera(this.entrega().dataRecebimento));
  protected readonly atrasada = computed(() => estaAtrasada(this.entrega()));
}
