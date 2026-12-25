import { DOCUMENT, effect, inject, Service, signal } from '@angular/core';

const CHAVE_DO_TEMA = 'es-tema';

@Service()
export class Tema {
  private readonly documento = inject(DOCUMENT);

  public readonly escuro = signal(lerTemaSalvo());

  constructor() {
    effect(() => {
      const ativo = this.escuro();
      this.documento.documentElement.classList.toggle('tema-escuro', ativo);
      try {
        localStorage.setItem(CHAVE_DO_TEMA, ativo ? 'escuro' : 'claro');
      } catch {
        // Ignora ambientes sem escrita em localStorage
      }
    });
  }

  public alternar(): void {
    this.escuro.update(valor => !valor);
  }
}

function lerTemaSalvo(): boolean {
  try {
    return localStorage.getItem(CHAVE_DO_TEMA) === 'escuro';
  } catch {
    return false;
  }
}
