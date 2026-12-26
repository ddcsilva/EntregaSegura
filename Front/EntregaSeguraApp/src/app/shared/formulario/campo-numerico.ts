import { MatIconButton } from '@angular/material/button';
import { _IdGenerator } from '@angular/cdk/a11y';
import { Component, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-numerico',
  template: `
    <label class="es-rotulo" [for]="idCampo" [class.obrigatorio]="campo()().required()">{{ rotulo() }}</label>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <input [id]="idCampo" matInput type="number" [class.com-botoes]="limite()" [formField]="campo()" />
      @if (limite()) {
        <button
          matIconButton
          matPrefix
          type="button"
          [attr.aria-label]="'Diminuir ' + rotulo()"
          [disabled]="campo()().disabled() || (campo()().value() ?? 0) <= 1"
          (click)="ajustar(-1)"
        >
          <mat-icon>remove</mat-icon>
        </button>
      }
      @if (limite(); as maximo) {
        <button
          matIconButton
          matSuffix
          type="button"
          [attr.aria-label]="'Aumentar ' + rotulo()"
          [disabled]="campo()().disabled() || (campo()().value() ?? 0) >= maximo"
          (click)="ajustar(1)"
        >
          <mat-icon>add</mat-icon>
        </button>
      }
      @if (icone()) {
        <mat-icon matSuffix aria-hidden="true">{{ icone() }}</mat-icon>
      }
      @if (dica()) {
        <mat-hint>{{ dica() }}</mat-hint>
      }
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  styles: `
    input.com-botoes {
      text-align: center;
      appearance: textfield;
    }
    input.com-botoes::-webkit-inner-spin-button {
      appearance: none;
    }
  `,
  imports: [MatIconButton, FormField, MatFormFieldModule, MatIcon, MatInput]
})
export class CampoNumerico {
  protected readonly idCampo = inject(_IdGenerator).getId('es-campo-');
  readonly campo = input.required<FieldTree<number | null>>();
  readonly rotulo = input.required<string>();
  readonly limite = input<number>();
  protected ajustar(delta: number) {
    const campo = this.campo()();
    campo.value.set(Math.max(1, Math.min(this.limite()!, Math.trunc(campo.value() ?? 0) + delta)));
    campo.markAsTouched();
    campo.markAsDirty();
  }
  readonly icone = input('');
  readonly dica = input('');

  protected readonly erro = obterMensagemDeErro;
}
