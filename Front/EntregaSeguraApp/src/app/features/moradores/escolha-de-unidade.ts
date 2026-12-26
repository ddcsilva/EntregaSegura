import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { GradeDeUnidades } from '@app/features/condominios';
import { Unidade } from '@app/features/unidades';
import { contar } from '@app/shared/texto';

@Component({
  selector: 'app-escolha-de-unidade',
  imports: [GradeDeUnidades],
  template: ` <div class="blocos" role="group" aria-label="Selecionar bloco">
      @for (b of blocos(); track b) {
        <button type="button" class="es-escolha" [attr.aria-pressed]="bloco() === b" (click)="abrirBloco(b)">
          <img [src]="b % 2 ? 'assets/bloco-azul.svg' : 'assets/bloco-verde.svg'" width="45" height="44" alt="" />
          Bloco {{ b }}
        </button>
      }
    </div>
    <app-grade-de-unidades
      [andares]="andares()"
      [unidade]="atual()"
      [lista]="false"
      [cadastros]="true"
      [colunas]="colunas()"
      (selecionar)="$event.id && escolher.emit($event.id)"
    />
    <p class="es-muted" role="status">
      @if (selecionada(); as u) {
        <strong>{{ u.descricaoUnidade }}</strong> ·
        {{ contar(u.quantidadeMoradores, 'morador cadastrado', 'moradores cadastrados') }}
      } @else {
        Selecione uma unidade. O ícone de pessoa indica onde já há moradores.
      }
    </p>`,
  styles: `
    :host {
      display: block;
      container: portas / inline-size;
      --azul: var(--es-primary);
      --cinza: var(--es-text-muted);
      --borda: 1px solid var(--es-border);
    }
    .blocos {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 132px), 1fr));
      gap: 9px;
      padding: 4px;
      max-height: 154px;
      overflow: auto;
      margin-bottom: 10px;
    }
    p {
      font-size: var(--es-texto-sm);
      margin: 0 5px;
    }
    strong {
      color: var(--es-primary);
    }
    @container portas(max-width:300px) {
      .blocos {
        grid-template-columns: 1fr 1fr;
      }
      .blocos button {
        font-size: 12px;
        gap: 2px;
        padding: 6px 0;
      }
      .blocos img {
        width: 32px;
      }
    }
  `
})
export class EscolhaDeUnidade {
  readonly unidades = input.required<Unidade[]>();
  readonly atual = input.required<number | null>();
  readonly escolher = output<number | null>();
  protected readonly contar = contar;
  protected readonly selecionada = computed(() => this.unidades().find(u => u.id === this.atual()));
  protected readonly blocos = computed(() => [...new Set(this.unidades().map(u => u.bloco))].sort((a, b) => a - b));
  protected readonly bloco = linkedSignal<number | undefined, number>({
    source: () => this.selecionada()?.bloco,
    computation: (valor, anterior) => valor ?? anterior?.value ?? this.blocos()[0]
  });
  protected abrirBloco(numero: number) {
    if (this.bloco() === numero) return;
    this.bloco.set(numero);
    if (this.atual() !== null) this.escolher.emit(null);
  }
  private readonly locais = computed(() => this.unidades().filter(u => u.bloco === this.bloco()));
  protected readonly colunas = computed(() => Math.max(1, ...this.locais().map(u => u.numero)));
  protected readonly andares = computed(() => {
    const posicoes = new Map(this.locais().map(u => [u.andar + ':' + u.numero, u]));
    const pisos = [...new Set(this.locais().map(u => u.andar))].sort((a, b) => b - a);
    return pisos.map(andar => ({
      andar,
      portas: Array.from({ length: this.colunas() }, (_, i) => {
        const numero = i + 1;
        const u = posicoes.get(andar + ':' + numero);
        return {
          id: u?.id ?? null,
          numero,
          andar,
          moradores: u?.quantidadeMoradores ?? 0,
          oculta: !u,
          pendentes: 0,
          atrasadas: 0
        };
      })
    }));
  });
}
