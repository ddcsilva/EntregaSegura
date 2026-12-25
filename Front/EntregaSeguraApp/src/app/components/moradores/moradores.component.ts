import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Morador } from '@app/models/morador.model';
import { MoradorService } from '@app/services/morador.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { TituloComponent } from '../../shared/components/titulo/titulo.component';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow } from '@angular/material/table';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { FormatarTelefonePipe } from '../../shared/helpers/formatar-telefone.pipe';

@Component({
    selector: 'app-moradores',
    templateUrl: './moradores.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, FormatarTelefonePipe]
})
export class MoradoresComponent extends ListaBaseComponent<Morador> {
  public readonly colunas = ['nome', 'telefone', 'ramal', 'nomeCondominio', 'descricaoUnidade', 'acoes'];

  protected readonly service = inject(MoradorService);

  protected override obterValor(morador: Morador, coluna: string): string | number {
    switch (coluna) {
      case 'nome': return morador.pessoa.nome;
      case 'telefone': return morador.pessoa.telefone;
      default: return super.obterValor(morador, coluna);
    }
  }

  protected descrever(morador: Morador): string {
    return `o morador ${morador.pessoa.nome}`;
  }
}
