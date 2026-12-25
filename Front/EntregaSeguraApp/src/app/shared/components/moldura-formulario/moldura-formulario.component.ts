import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

/** Título, botão de voltar e botões de ação. Fica dentro da tag `form`, e os campos vêm como conteúdo. */
@Component({
    selector: 'app-moldura-formulario',
    templateUrl: './moldura-formulario.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MolduraFormularioComponent {
  @Input() titulo = '';
  @Input() icone = '';
  @Input() rotaDeVolta = '';
  @Input() salvando = false;
  @Input() somenteLeitura = false;
  @Output() readonly limpar = new EventEmitter<void>();
}
