import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-numerico',
  template: `
    <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
      <mat-label>{{ rotulo() }}</mat-label>
      <input matInput type="number" [formField]="campo()" />
      @if (icone()) {
        <mat-icon matSuffix aria-hidden="true">{{ icone() }}</mat-icon>
      }
      @if (dica()) {
        <mat-hint>{{ dica() }}</mat-hint>
      }
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  imports: [FormField, MatFormFieldModule, MatIcon, MatInput]
})
export class CampoNumerico {
  readonly campo = input.required<FieldTree<number | null>>();
  readonly rotulo = input.required<string>();
  readonly icone = input('');
  readonly dica = input('');

  protected readonly erro = obterMensagemDeErro;
}
