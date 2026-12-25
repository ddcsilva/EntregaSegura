import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-titulo',
    templateUrl: './titulo.component.html',
    styleUrls: ['./titulo.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TituloComponent {
  @Input() titulo: string = '';
  @Input() icone: string = '';
}
