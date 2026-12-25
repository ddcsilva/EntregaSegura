import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-numerico',
  template: `
    <mat-form-field>
      <mat-label>{{ rotulo() }}</mat-label>
      <input matInput type="number" [formField]="campo()" />
      <mat-icon matSuffix>{{ icone() }}</mat-icon>
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  imports: [FormField, MatFormFieldModule, MatIcon, MatInput]
})
export class CampoNumerico {
  readonly campo = input.required<FieldTree<number | null>>();
  readonly rotulo = input.required<string>();
  readonly icone = input.required<string>();

  protected readonly erro = obterMensagemDeErro;
}
