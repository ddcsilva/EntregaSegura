import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { Titulo } from '@app/shared/titulo/titulo';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardContent } from '@angular/material/card';

/** Título, botão de voltar e botões de ação. Fica dentro da tag `form`, e os campos vêm como conteúdo. */
@Component({
    selector: 'app-moldura-formulario',
    templateUrl: './moldura-de-formulario.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [Titulo, MatButton, RouterLink, MatIcon, MatCard, MatCardContent]
})
export class MolduraDeFormulario {
  readonly titulo = input('');
  readonly icone = input('');
  readonly rotaDeVolta = input('');
  readonly salvando = input(false);
  readonly somenteLeitura = input(false);
  readonly limpar = output<void>();
}
