import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Transportadora } from '@app/models/transportadora.model';
import { TransportadoraService } from '@app/services/transportadora.service';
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
import { FormatarCnpjPipe } from '../../shared/helpers/formatar-cnpj.pipe';

@Component({
    selector: 'app-transportadoras',
    templateUrl: './transportadoras.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, FormatarTelefonePipe, FormatarCnpjPipe]
})
export class TransportadorasComponent extends ListaBaseComponent<Transportadora> {
  public readonly colunas = ['nome', 'telefone', 'cnpj', 'email', 'acoes'];

  protected readonly service = inject(TransportadoraService);

  protected descrever(transportadora: Transportadora): string {
    return `a transportadora ${transportadora.nome}`;
  }
}
