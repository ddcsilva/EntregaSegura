import { computed, Service, signal } from '@angular/core';

/** Conta as requisições em andamento, para que a primeira a terminar não esconda o aviso das outras. */
@Service()
export class Carregamento {
  private readonly emAndamento = signal(0);

  public readonly ativo = computed(() => this.emAndamento() > 0);

  public iniciar(): void {
    this.emAndamento.update(total => total + 1);
  }

  public concluir(): void {
    this.emAndamento.update(total => total - 1);
  }
}
