import { booleanAttribute, Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-de-texto',
  template: `
    <mat-form-field>
      <mat-label>{{ rotulo() }}</mat-label>
      @if (mascara()) {
        <input matInput [formField]="campo()" [mask]="mascara()" [class.maiusculas]="maiusculas()" />
      } @else {
        <input matInput [formField]="campo()" [type]="tipo()" [attr.autocomplete]="autocomplete()" />
      }
      @if (icone()) {
        <mat-icon matSuffix>{{ icone() }}</mat-icon>
      }
      <mat-hint>{{ dica() }}</mat-hint>
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  styles: `
    .maiusculas {
      text-transform: uppercase;
    }
  `,
  providers: [provideNgxMask()],
  imports: [FormField, MatFormFieldModule, MatIcon, MatInput, NgxMaskDirective]
})
export class CampoDeTexto {
  readonly campo = input.required<FieldTree<string>>();
  readonly rotulo = input.required<string>();
  readonly icone = input('');
  readonly tipo = input<'text' | 'email' | 'password'>('text');
  readonly autocomplete = input('off');
  readonly dica = input('');
  readonly mascara = input('');
  readonly maiusculas = input(false, { transform: booleanAttribute });

  protected readonly erro = obterMensagemDeErro;
}
