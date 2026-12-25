import { inject, Service } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';

/**
 * Guarda no endereço o que a pessoa pesquisou e a página em que estava, para o "voltar" do navegador e para
 * links salvos. Também lembra o último estado de cada lista, para o botão "Voltar" dos cadastros.
 */
@Service()
export class EstadoDaLista {
  private readonly router = inject(Router);
  private readonly parametros = new Map<string, Params>();

  /** Parâmetros para voltar à lista como ela estava. */
  public ultimo(rotaDaLista: string): Params {
    return this.parametros.get(rotaDaLista) ?? {};
  }

  /** Um valor nulo tira o parâmetro do endereço. */
  public guardar(rota: ActivatedRoute, mudancas: Params): void {
    const caminho = this.caminhoAtual();
    const todos = { ...rota.snapshot.queryParams, ...this.parametros.get(caminho), ...mudancas };
    const parametros = Object.fromEntries(Object.entries(todos).filter(([, valor]) => valor !== null));

    this.parametros.set(caminho, parametros);
    this.router.navigate([], { relativeTo: rota, queryParams: parametros, replaceUrl: true });
  }

  /** Chamado ao abrir a lista: o endereço vale mais que a memória. */
  public iniciar(rota: ActivatedRoute): void {
    this.parametros.set(this.caminhoAtual(), rota.snapshot.queryParams);
  }

  private caminhoAtual(): string {
    return this.router.url.split('?')[0];
  }
}
