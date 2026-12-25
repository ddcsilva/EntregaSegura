import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MatToolbar, MatToolbarRow } from '@angular/material/toolbar';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'app-titulo',
    templateUrl: './titulo.html',
    styleUrl: './titulo.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatToolbar, MatToolbarRow, MatIcon]
})
export class Titulo {
  readonly titulo = input<string>('');
  readonly icone = input<string>('');
}
