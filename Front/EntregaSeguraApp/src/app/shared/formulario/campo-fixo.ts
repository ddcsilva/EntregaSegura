import { Component, input } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

/** Informação que a pessoa só consulta, com a mesma aparência dos campos. */
@Component({
  selector: 'app-campo-fixo',
  template: `
    <mat-form-field>
      <mat-label>{{ rotulo() }}</mat-label>
      <input matInput disabled [value]="valor()" />
      <mat-icon matSuffix>{{ icone() }}</mat-icon>
    </mat-form-field>
  `,
  imports: [MatFormFieldModule, MatIcon, MatInput]
})
export class CampoFixo {
  readonly rotulo = input.required<string>();
  readonly icone = input.required<string>();
  readonly valor = input.required<string>();
}
