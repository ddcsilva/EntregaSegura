import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Transportadora } from './transportadora.model';
import { TransportadorasApi } from './transportadoras-api';
import { ListaBase } from '@app/core/cadastro/lista-base';
import { Titulo } from '@app/shared/titulo/titulo';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import {
  MatTable,
  MatColumnDef,
  MatHeaderCellDef,
  MatHeaderCell,
  MatCellDef,
  MatCell,
  MatHeaderRowDef,
  MatHeaderRow,
  MatRowDef,
  MatRow,
  MatNoDataRow
} from '@angular/material/table';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { FormatarTelefone } from '@app/shared/formatacao/formatar-telefone';
import { FormatarCnpj } from '@app/shared/formatacao/formatar-cnpj';

@Component({
  selector: 'app-transportadoras',
  templateUrl: './lista-de-transportadoras.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    Titulo,
    FormsModule,
    MatButton,
    RouterLink,
    MatTable,
    MatSort,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatSortHeader,
    MatCellDef,
    MatCell,
    MatIconButton,
    MatTooltip,
    MatIcon,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    MatNoDataRow,
    MatPaginator,
    FormatarTelefone,
    FormatarCnpj
  ]
})
export class ListaDeTransportadoras extends ListaBase<Transportadora> {
  public readonly colunas = ['nome', 'telefone', 'cnpj', 'email', 'acoes'];

  protected readonly service = inject(TransportadorasApi);

  protected descrever(transportadora: Transportadora): string {
    return `a transportadora ${transportadora.nome}`;
  }
}
