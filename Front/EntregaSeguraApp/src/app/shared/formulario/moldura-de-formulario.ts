import { Component, computed, inject, input, Signal } from '@angular/core';
import { FieldTree, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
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

/** Título com o link de voltar, um painel com os campos e os botões embaixo. */
@Component({
  selector: 'app-moldura-de-formulario',
  templateUrl: './moldura-de-formulario.html',
  styleUrl: './moldura-de-formulario.scss',
  imports: [FormRoot, MatButton, MatProgressSpinner, Titulo],
  host: { '(window:beforeunload)': 'tela().alterado() && $event.preventDefault()' }
})
export class MolduraDeFormulario<M> {
  readonly tela = input.required<TelaDeFormulario<M>>();
  readonly acao = input('Salvar');
  readonly mostrarVoltar = input(true);

  private readonly estado = inject(EstadoDaLista);

  protected readonly parametrosDeVolta = computed(() => this.estado.ultimo(this.tela().rotaDeVolta));
}
