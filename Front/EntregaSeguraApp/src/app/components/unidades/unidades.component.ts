import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { Unidade } from '@app/models/unidade.model';
import { CondominioService } from '@app/services/condominio.service';
import { UnidadeService } from '@app/services/unidade.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { normalizarTexto } from '@app/shared/helpers/texto';

@Component({
    selector: 'app-unidades',
    templateUrl: './unidades.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class UnidadesComponent extends ListaBaseComponent<Unidade> implements OnInit {
  public readonly colunas = ['bloco', 'andar', 'numero', 'nomeCondominio', 'acoes'];
  public condominios: Condominio[] = [];
  public condominioId: number | null = null;

  protected readonly service = inject(UnidadeService);
  private readonly condominioService = inject(CondominioService);

  override ngOnInit(): void {
    super.ngOnInit();

    this.condominioService.obterTodos().subscribe({
      next: condominios => this.condominios = condominios,
      error: erro => this.mensagens.erro(erro)
    });
  }

  public override aplicarFiltro(): void {
    // A tabela só refaz a filtragem quando este texto muda, por isso ele inclui o condomínio
    this.dataSource.filter = `${this.condominioId}|${this.filtro}`;
  }

  protected override corresponde(unidade: Unidade, filtro: string): boolean {
    if (this.condominioId !== null && unidade.condominioId !== this.condominioId) return false;

    // Números precisam ser iguais: pesquisar 1 não deve trazer o andar 10
    return normalizarTexto(unidade.nomeCondominio).includes(filtro)
      || [unidade.bloco, unidade.andar, unidade.numero].some(numero => String(numero) === filtro);
  }

  protected descrever(unidade: Unidade): string {
    return `a ${unidade.descricaoUnidade} do condomínio ${unidade.nomeCondominio}`;
  }
}
