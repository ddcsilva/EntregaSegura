import { _IdGenerator } from '@angular/cdk/a11y';
import { Component, computed, effect, inject, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
  MatAutocompleteTrigger
} from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { normalizarTexto } from '@app/shared/texto';
import { obterMensagemDeErro } from './mensagem-de-erro';

export interface OpcaoAutocomplete<V> {
  valor: V;
  texto: string;
  subtitulo?: string;
}

@Component({
  selector: 'app-campo-autocomplete',
  host: { '[class.invalido]': 'invalido()' },
  template: `
    <label class="es-rotulo" [for]="idCampo" [class.obrigatorio]="campo()().required()">{{ rotulo() }}</label>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <input
        [id]="idCampo"
        #inputEl
        matInput
        type="text"
        [placeholder]="placeholder()"
        [disabled]="campo()().disabled()"
        [required]="campo()().required()"
        [errorStateMatcher]="estadoDeErro"
        [value]="textoDigitado()"
        [matAutocomplete]="auto"
        (input)="aoDigitar(inputEl.value)"
        (focus)="aoFocar(inputEl)"
        (blur)="aoSair()"
      />
      @if (textoDigitado() && !campo()().disabled()) {
        <button matIconButton matSuffix type="button" aria-label="Limpar seleção" (click)="limpar()">
          <mat-icon>close</mat-icon>
        </button>
      } @else {
        <mat-icon matSuffix aria-hidden="true">arrow_drop_down</mat-icon>
      }

      <mat-autocomplete #auto="matAutocomplete" [displayWith]="exibir" (optionSelected)="aoSelecionar($event)">
        @for (opcao of filtradas(); track opcao.valor) {
          <mat-option [value]="opcao">
            <div class="opcao">
              <span class="opcao__texto">{{ opcao.texto }}</span>
              @if (opcao.subtitulo) {
                <small class="opcao__sub">{{ opcao.subtitulo }}</small>
              }
            </div>
          </mat-option>
        } @empty {
          <mat-option disabled>Nenhuma opção encontrada</mat-option>
        }
      </mat-autocomplete>

      @if (dica()) {
        <mat-hint>{{ dica() }}</mat-hint>
      }
      @if (campo()().touched() && campo()().invalid()) {
        <mat-error>{{ erro(campo()) }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: `
    .opcao {
      display: flex;
      flex-direction: column;
      line-height: 1.3;
      padding: 4px 0;
    }

    .opcao__sub {
      color: var(--es-text-muted);
      font-size: 0.75rem;
    }
  `,
  imports: [MatAutocompleteModule, MatFormFieldModule, MatIcon, MatIconButton, MatInput]
})
export class CampoAutocomplete<V extends string | number> {
  protected readonly idCampo = inject(_IdGenerator).getId('es-campo-');
  readonly campo = input.required<FieldTree<V | null>>();
  readonly rotulo = input.required<string>();
  readonly opcoes = input.required<readonly OpcaoAutocomplete<V>[]>();
  readonly placeholder = input('Digite para buscar…');
  readonly dica = input('');
  readonly escolhida = output<V | null>();

  protected readonly aberto = signal(false);

  private readonly sugestoes = viewChild(MatAutocompleteTrigger);
  protected aoFocar(campo: HTMLInputElement) {
    this.aberto.set(true);
    if (campo.dataset['validacao']) queueMicrotask(() => this.sugestoes()?.closePanel());
  }
  private readonly controle = viewChild(MatInput);
  protected readonly invalido = computed(() => this.campo()().touched() && this.campo()().invalid());
  protected readonly estadoDeErro: ErrorStateMatcher = {
    isErrorState: this.invalido
  };

  private readonly opcaoSelecionada = computed(() => {
    const valor = this.campo()().value();
    return valor === null ? null : (this.opcoes().find(opcao => opcao.valor === valor) ?? null);
  });

  protected readonly textoDigitado = linkedSignal<OpcaoAutocomplete<V> | null, string>({
    source: this.opcaoSelecionada,
    computation: opcao => (opcao ? opcao.texto : '')
  });

  protected readonly filtradas = computed(() => {
    const termo = normalizarTexto(this.textoDigitado());
    const selecionada = this.opcaoSelecionada();
    if (!termo || (selecionada && normalizarTexto(selecionada.texto) === termo)) return this.opcoes();

    return this.opcoes().filter(
      opcao => normalizarTexto(opcao.texto).includes(termo) || normalizarTexto(opcao.subtitulo ?? '').includes(termo)
    );
  });

  protected readonly erro = obterMensagemDeErro;
  protected readonly exibir = (opcao: OpcaoAutocomplete<V> | string | null): string =>
    typeof opcao === 'string' ? opcao : (opcao?.texto ?? '');

  constructor() {
    // O autocomplete mantém o texto separado do ID, sem NgControl no input.
    effect(() => {
      this.invalido();
      this.controle()?.updateErrorState();
    });
    effect(() => {
      // Sincroniza quando o formulário é resetado externamente
      if (this.campo()().value() === null && !this.aberto()) this.textoDigitado.set('');
    });
  }

  private campoInterno(): FieldTree<string | number | null> {
    return this.campo() as FieldTree<unknown> as FieldTree<string | number | null>;
  }

  protected aoDigitar(texto: string): void {
    this.textoDigitado.set(texto);
    if (this.campo()().value() !== null) {
      this.campoInterno()().value.set(null);
      this.escolhida.emit(null);
    }
  }

  protected aoSelecionar(evento: MatAutocompleteSelectedEvent): void {
    const opcao = evento.option.value as OpcaoAutocomplete<V>;
    this.textoDigitado.set(opcao.texto);
    this.campoInterno()().value.set(opcao.valor);
    this.campoInterno()().markAsDirty();
    this.campoInterno()().markAsTouched();
    this.escolhida.emit(opcao.valor);
  }

  protected aoSair(): void {
    this.aberto.set(false);
    this.campoInterno()().markAsTouched();
    const selecionada = this.opcaoSelecionada();
    if (!selecionada) this.textoDigitado.set('');
    else this.textoDigitado.set(selecionada.texto);
  }

  protected limpar(): void {
    this.textoDigitado.set('');
    this.campoInterno()().value.set(null);
    this.campoInterno()().markAsDirty();
    this.escolhida.emit(null);
  }
}
