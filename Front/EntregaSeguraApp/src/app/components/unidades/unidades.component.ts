import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { Unidade } from '@app/models/unidade.model';
import { CondominioService } from '@app/services/condominio.service';
import { UnidadeService } from '@app/services/unidade.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { normalizarTexto } from '@app/shared/helpers/texto';
import { TituloComponent } from '../../shared/components/titulo/titulo.component';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow } from '@angular/material/table';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';

@Component({
    selector: 'app-unidades',
    templateUrl: './unidades.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, MatFormField, MatLabel, MatSelect, MatOption, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator]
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
