import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { MASCARA_DE_CPF, MASCARA_DE_TELEFONE } from '@app/shared/formulario/mascaras';
import { Pessoa } from './pessoa.model';

@Component({
  selector: 'app-campos-de-pessoa',
  template: `
    <div class="campos">
      <app-campo-de-texto rotulo="Nome" icone="person" [campo]="campos().nome" />
      <app-campo-de-texto rotulo="CPF" icone="credit_card" [mascara]="mascaraDeCpf" [campo]="campos().cpf" />
      <app-campo-de-texto rotulo="Telefone" icone="phone" [mascara]="mascaraDeTelefone" [campo]="campos().telefone" />
      <app-campo-de-texto rotulo="E-mail" icone="mail" tipo="email" [campo]="campos().email" />
    </div>
  `,
  imports: [CampoDeTexto]
})
export class CamposDePessoa {
  readonly campos = input.required<FieldTree<Pessoa>>();

  protected readonly mascaraDeCpf = MASCARA_DE_CPF;
  protected readonly mascaraDeTelefone = MASCARA_DE_TELEFONE;
}
