import { Component, computed, inject, input } from '@angular/core';
import { _IdGenerator } from '@angular/cdk/a11y';
import { LIMITES_DO_CONDOMINIO as limites } from './limites-do-condominio';

/** Um padrão repetido por andar e porta mantém o desenho leve mesmo com 8 mil unidades. */
@Component({
  selector: 'app-fachada',
  host: { 'aria-hidden': 'true' },
  template: ` <svg
    [attr.viewBox]="'0 ' + (124 - altura()) + ' ' + largura() + ' ' + (26 + altura())"
    preserveAspectRatio="xMidYMid meet"
  >
    <defs>
      @for (cor of ['#225b91', '#21746e']; track cor; let i = $index) {
        <pattern
          [attr.id]="id + i"
          patternUnits="objectBoundingBox"
          [attr.width]="1 / portas()"
          [attr.height]="1 / pisos()"
          viewBox="0 0 10 10"
          preserveAspectRatio="none"
        >
          <path d="M1 1H9V9H1Z" [attr.fill]="cor" />
        </pattern>
      }
    </defs>
    <path [attr.d]="'M2 145H' + (largura() - 2)" stroke="#7baba9" stroke-width="3" stroke-linecap="round" />
    @for (b of torres(); track b) {
      <g
        [attr.transform]="'translate(' + (35 + b * 78) + ' ' + (144 - altura()) + ')'"
        [attr.fill]="b % 2 ? '#21746e' : '#225b91'"
      >
        <path d="M13 -11h36V0H13Z" [attr.fill]="b % 2 ? '#8dcec4' : '#a1c7e9'" />
        <path d="M22 -14h12v6H22Z" />
        <rect width="62" [attr.height]="altura()" [attr.fill]="b % 2 ? '#afe1d6' : '#bddcf5'" />
        <rect x="47" width="15" [attr.height]="altura()" opacity=".21" />
        <rect x="5" y="5" width="52" [attr.height]="altura() - 17" [attr.fill]="'url(#' + id + (b % 2) + ')'" />
        <rect x="-3" y="-5" width="68" height="6" />
        <rect x="24" [attr.y]="altura() - 10" width="14" height="10" fill="#143554" />
      </g>
    }
    @for (x of [15, largura() - 15]; track x) {
      <path [attr.d]="'M' + x + ' 145v-18'" stroke="#275062" stroke-width="3" />
      <rect [attr.x]="x - 9" y="106" width="18" height="28" rx="9" fill="#58a58d" />
    }
  </svg>`,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `
})
export class Fachada {
  readonly blocos = input.required<number>();
  readonly andares = input.required<number>();
  readonly unidades = input.required<number>();
  protected readonly id = inject(_IdGenerator).getId('fachada-') + '-';
  protected readonly pisos = computed(() => Math.min(limites.andares, Math.max(1, this.andares())));
  protected readonly portas = computed(() => Math.min(limites.unidadesPorAndar, Math.max(1, this.unidades())));
  protected readonly torres = computed(() =>
    Array.from({ length: Math.min(limites.blocos, Math.max(1, this.blocos())) }, (_, i) => i)
  );
  protected readonly largura = computed(() => this.torres().length * 78 + 54);
  protected readonly altura = computed(() => Math.min(125, 29 + this.pisos() * 13));
}
