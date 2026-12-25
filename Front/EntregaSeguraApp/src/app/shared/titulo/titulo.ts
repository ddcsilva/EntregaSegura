import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatToolbar } from '@angular/material/toolbar';

@Component({
  selector: 'app-titulo',
  template: `
    <mat-toolbar>
      <mat-icon>{{ icone() }}</mat-icon>
      <h1>{{ titulo() }}</h1>
    </mat-toolbar>
  `,
  styleUrl: './titulo.scss',
  imports: [MatIcon, MatToolbar]
})
export class Titulo {
  readonly titulo = input.required<string>();
  readonly icone = input.required<string>();
}
