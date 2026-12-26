import { Component, input } from '@angular/core';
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
    <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
      <mat-label>{{ rotulo() }}</mat-label>
      <input matInput placeholder="dd/mm/aaaa" [matDatepicker]="calendario" [formField]="campo()" />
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
  readonly campo = input.required<FieldTree<Date | null>>();
  readonly rotulo = input.required<string>();

  protected readonly erro = obterMensagemDeErro;
}
