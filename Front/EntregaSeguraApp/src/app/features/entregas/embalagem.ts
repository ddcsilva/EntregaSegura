import { Component, computed, input } from '@angular/core';

export const EMBALAGENS = ['Caixa', 'Envelope', 'Sacola'] as const;
type Tipo = (typeof EMBALAGENS)[number];

export function tipoDeEmbalagem(texto: string) {
  const inicio = texto.trim().split(/\s+/)[0].toLowerCase();
  return EMBALAGENS.find(tipo => tipo.toLowerCase() === inicio);
}

export function trocarEmbalagem(texto: string, tipo: Tipo) {
  const anterior = tipoDeEmbalagem(texto);
  const detalhe = anterior ? texto.trim().slice(anterior.length).trim() : texto.trim();
  return detalhe ? tipo + ' ' + detalhe : tipo;
}

@Component({
  selector: 'app-embalagem',
  host: { 'aria-hidden': 'true' },
  template: ` <svg viewBox="0 0 40 40" width="34" height="34">
    @switch (tipo()) {
      @case ('Caixa') {
        <path fill="#efb968" d="M3 11 20 3 37 11V29L20 37 3 29Z" />
        <path fill="#a96429" d="M20 19 37 11V29L20 37Z" />
        <path fill="#ffd997" d="M3 11 20 3 37 11 20 19Z" />
        <path fill="#fff5dc" d="M10 8 15 5 32 13V21L27 23V16Z" />
      }
      @case ('Envelope') {
        <rect x="2" y="7" width="36" height="26" fill="#6fa8d8" rx="3" />
        <path fill="#235b94" d="M2 10 20 25 38 10V8H2Z" />
        <path fill="#bbddff" d="M2 7 20 21 38 7Z" />
      }
      @case ('Sacola') {
        <path stroke="#206a66" stroke-width="3" fill="none" d="M13 16V10A7 7 0 0 1 27 10V16" />
        <path fill="#69b9ae" d="M6 12H34L37 37H3Z" />
        <path fill="#206a66" d="M27 12H34L37 37H27Z" />
        <path stroke="#fff" stroke-width="3" fill="none" d="M10 18H21" />
      }
      @default {
        <rect x="5" y="10" width="30" height="25" rx="3" fill="#7893af" />
        <rect x="3" y="6" width="34" height="8" rx="2" fill="#415e82" />
        <path stroke="#fff" stroke-width="4" d="M14 21H26" />
      }
    }
  </svg>`,
  styles: `
    :host {
      display: flex;
      flex-shrink: 0;
    }
  `
})
export class Embalagem {
  readonly descricao = input.required<string>();
  protected readonly tipo = computed(() => tipoDeEmbalagem(this.descricao()));
}
