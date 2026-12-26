import { _IdGenerator } from '@angular/cdk/a11y';
import { booleanAttribute, Component, inject, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-de-texto',
  template: `
    <label class="es-rotulo" [for]="idCampo" [class.obrigatorio]="campo()().required()">{{ rotulo() }}</label>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      @if (multiline()) {
        <textarea [id]="idCampo" matInput [rows]="linhas()" [formField]="campo()"></textarea>
      } @else if (mascara()) {
        <input [id]="idCampo" matInput [formField]="campo()" [mask]="mascara()" [class.maiusculas]="maiusculas()" />
      } @else if (tipo() === 'password') {
        <input
          [id]="idCampo"
          matInput
          [formField]="campo()"
          [type]="mostrarSenha() ? 'text' : 'password'"
          [attr.autocomplete]="autocomplete()"
        />
      } @else {
        <input [id]="idCampo" matInput [formField]="campo()" [type]="tipo()" [attr.autocomplete]="autocomplete()" />
      }
      @if (tipo() === 'password') {
        <button
          matIconButton
          matSuffix
          type="button"
          [attr.aria-label]="mostrarSenha() ? 'Ocultar senha' : 'Mostrar senha'"
          (click)="mostrarSenha.set(!mostrarSenha())"
        >
          <mat-icon>{{ mostrarSenha() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
      }
      @if (icone() && tipo() !== 'password') {
        <mat-icon matSuffix aria-hidden="true">{{ icone() }}</mat-icon>
      }
      @if (dica()) {
        <mat-hint>{{ dica() }}</mat-hint>
      }
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  styles: `
    .maiusculas {
      text-transform: uppercase;
    }
  `,
  providers: [provideNgxMask()],
  imports: [FormField, MatFormFieldModule, MatIcon, MatIconButton, MatInput, NgxMaskDirective]
})
export class CampoDeTexto {
  protected readonly idCampo = inject(_IdGenerator).getId('es-campo-');
  readonly campo = input.required<FieldTree<string>>();
  readonly rotulo = input.required<string>();
  readonly icone = input('');
  readonly tipo = input<'text' | 'email' | 'password'>('text');
  readonly autocomplete = input('off');
  readonly dica = input('');
  readonly mascara = input('');
  readonly maiusculas = input(false, { transform: booleanAttribute });
  readonly multiline = input(false, { transform: booleanAttribute });
  readonly linhas = input(3);

  protected readonly mostrarSenha = signal(false);
  protected readonly erro = obterMensagemDeErro;
}
