import { booleanAttribute, Component, computed, input, linkedSignal } from '@angular/core';

/** Foto da pessoa ou, sem ela, as iniciais. É decorativo: o nome precisa aparecer ao lado. */
@Component({
  selector: 'app-avatar-usuario',
  template: `
    @if (fotoValida(); as url) {
      <img alt="" [src]="url" (error)="falhaNaFoto.set(true)" />
    } @else {
      <span aria-hidden="true">{{ iniciais() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-grid;
      flex-shrink: 0;
      place-items: center;
      width: 36px;
      height: 36px;
      overflow: hidden;
      border-radius: 50%;
      background: #d3e2f5;
      color: #0f1e36;
      font-size: var(--es-texto-sm);
      font-weight: 700;
    }

    :host(.grande) {
      width: 88px;
      height: 88px;
      font-size: var(--es-texto-2xl);
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
  host: { '[class.grande]': 'grande()' }
})
export class AvatarUsuario {
  readonly nome = input('');
  readonly foto = input<string | null>(null);
  readonly grande = input(false, { transform: booleanAttribute });

  /** Uma foto nova merece outra tentativa. */
  protected readonly falhaNaFoto = linkedSignal({ source: this.foto, computation: () => false });
  protected readonly fotoValida = computed(() => (this.falhaNaFoto() ? null : this.foto()));

  protected readonly iniciais = computed(() => {
    const partes = this.nome().trim().split(/\s+/).filter(Boolean);
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return ((partes[0]?.[0] ?? '') + ultima).toUpperCase();
  });
}
