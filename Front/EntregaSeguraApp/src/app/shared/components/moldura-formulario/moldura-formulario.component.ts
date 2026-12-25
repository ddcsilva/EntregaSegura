import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { TituloComponent } from '../titulo/titulo.component';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardContent } from '@angular/material/card';

/** Título, botão de voltar e botões de ação. Fica dentro da tag `form`, e os campos vêm como conteúdo. */
@Component({
    selector: 'app-moldura-formulario',
    templateUrl: './moldura-formulario.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, MatButton, RouterLink, MatIcon, MatCard, MatCardContent]
})
export class MolduraFormularioComponent {
  readonly titulo = input('');
  readonly icone = input('');
  readonly rotaDeVolta = input('');
  readonly salvando = input(false);
  readonly somenteLeitura = input(false);
  readonly limpar = output<void>();
}
