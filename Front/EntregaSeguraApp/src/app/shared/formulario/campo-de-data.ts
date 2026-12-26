import { _IdGenerator } from '@angular/cdk/a11y';
import { Component, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { criarCalendarioEmPortugues } from '@app/shared/datas/calendario-em-portugues';
import { DataBrasileiraAdapter } from '@app/shared/datas/data-brasileira-adapter';
import { obterMensagemDeErro } from './mensagem-de-erro';

@Component({
  selector: 'app-campo-de-data',
  template: `
    <label class="es-rotulo" [for]="idCampo" [class.obrigatorio]="campo()().required()">{{ rotulo() }}</label>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <input [id]="idCampo" matInput placeholder="dd/mm/aaaa" [matDatepicker]="calendario" [formField]="campo()" />
      <mat-datepicker-toggle matSuffix [for]="calendario" />
      <mat-datepicker #calendario />
      <mat-error>{{ erro(campo()) }}</mat-error>
    </mat-form-field>
  `,
  providers: [
    provideNativeDateAdapter(),
    { provide: DateAdapter, useClass: DataBrasileiraAdapter },
    { provide: MatDatepickerIntl, useFactory: criarCalendarioEmPortugues }
  ],
  imports: [FormField, MatDatepickerModule, MatFormFieldModule, MatInput]
})
export class CampoDeData {
  protected readonly idCampo = inject(_IdGenerator).getId('es-campo-');
  readonly campo = input.required<FieldTree<Date | null>>();
  readonly rotulo = input.required<string>();

  protected readonly erro = obterMensagemDeErro;
}
