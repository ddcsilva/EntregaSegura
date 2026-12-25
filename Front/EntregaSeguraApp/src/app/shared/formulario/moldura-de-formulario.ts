import { Component, computed, inject, input, Signal } from '@angular/core';
import { FieldTree, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EstadoDaLista } from '@app/shared/tabela/estado-da-lista';
import { Titulo } from '@app/shared/titulo/titulo';

/** O que uma tela com formulário informa à moldura. */
export interface TelaDeFormulario<M> {
  readonly formulario: FieldTree<M>;
  readonly titulo: Signal<string>;
  readonly rotaDeVolta: string;
  /** Há dados digitados que ainda não foram salvos. */
  readonly alterado: Signal<boolean>;
  readonly somenteLeitura: Signal<boolean>;
  limpar(): void;
}

/** Título, botão de voltar, cartão com os campos e botões de limpar e salvar. */
@Component({
  selector: 'app-moldura-de-formulario',
  templateUrl: './moldura-de-formulario.html',
  styleUrl: './moldura-de-formulario.scss',
  imports: [FormRoot, MatButton, MatCard, MatCardContent, MatIcon, RouterLink, Titulo],
  // Fechar a aba ou recarregar a página não passa pelo guard da rota
  host: { '(window:beforeunload)': 'tela().alterado() && $event.preventDefault()' }
})
export class MolduraDeFormulario<M> {
  readonly tela = input.required<TelaDeFormulario<M>>();
  readonly icone = input.required<string>();

  private readonly estado = inject(EstadoDaLista);

  protected readonly parametrosDeVolta = computed(() => this.estado.ultimo(this.tela().rotaDeVolta));
}
