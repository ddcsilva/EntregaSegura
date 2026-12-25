import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { MASCARA_DE_CPF, MASCARA_DE_TELEFONE } from '@app/shared/formulario/mascaras';
import { Pessoa } from './pessoa.model';

@Component({
  selector: 'app-campos-de-pessoa',
  template: `
    <div class="es-campos">
      <app-campo-de-texto class="es-col-8" rotulo="Nome" [campo]="campos().nome" />
      <app-campo-de-texto class="es-col-4" rotulo="CPF" [mascara]="mascaraDeCpf" [campo]="campos().cpf" />
      <app-campo-de-texto class="es-col-8" rotulo="E-mail" tipo="email" [campo]="campos().email" />
      <app-campo-de-texto
        class="es-col-4"
        rotulo="Telefone"
        [mascara]="mascaraDeTelefone"
        [campo]="campos().telefone"
      />
    </div>
  `,
  imports: [CampoDeTexto]
})
export class CamposDePessoa {
  readonly campos = input.required<FieldTree<Pessoa>>();

  protected readonly mascaraDeCpf = MASCARA_DE_CPF;
  protected readonly mascaraDeTelefone = MASCARA_DE_TELEFONE;
}
