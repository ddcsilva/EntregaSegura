import { _IdGenerator } from '@angular/cdk/a11y';
import { Component, computed, inject, input, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { obterMensagemDeErro } from './mensagem-de-erro';

export interface Opcao<V> {
  valor: V;
  texto: string;
}

@Component({
  selector: 'app-campo-de-selecao',
  template: `
    <span class="es-rotulo" [id]="idCampo" [class.obrigatorio]="campo()().required()">{{ rotulo() }}</span>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <mat-select [aria-labelledby]="idCampo" [formField]="campoDoSelect()" (selectionChange)="escolhida.emit()">
        @for (opcao of opcoes(); track opcao.valor) {
          <mat-option [value]="opcao.valor">{{ opcao.texto }}</mat-option>
        }
      </mat-select>
      @if (icone()) {
        <mat-icon matSuffix aria-hidden="true">{{ icone() }}</mat-icon>
      }
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  imports: [FormField, MatFormFieldModule, MatIcon, MatSelectModule]
})
export class CampoDeSelecao<V extends string | number> {
  protected readonly idCampo = inject(_IdGenerator).getId('es-campo-');
  readonly campo = input.required<FieldTree<V | null>>();
  readonly rotulo = input.required<string>();
  readonly icone = input('');
  readonly opcoes = input.required<readonly Opcao<V>[]>();

  /** Só quando a pessoa escolhe, e não quando o formulário é preenchido. */
  readonly escolhida = output<void>();

  /** O compilador não consegue conferir o tipo genérico no HTML; quem usa o componente continua conferido. */
  protected readonly campoDoSelect = computed(
    () => this.campo() as FieldTree<unknown> as FieldTree<string | number | null>
  );

  protected readonly erro = obterMensagemDeErro;
}
