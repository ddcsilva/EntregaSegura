import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Morador } from './morador.model';
import { MoradoresApi } from './moradores-api';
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

@Component({
  selector: 'app-moradores',
  templateUrl: './lista-de-moradores.html',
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
    FormatarTelefone
  ]
})
export class ListaDeMoradores extends ListaBase<Morador> {
  public readonly colunas = ['nome', 'telefone', 'ramal', 'nomeCondominio', 'descricaoUnidade', 'acoes'];

  protected readonly service = inject(MoradoresApi);

  protected override obterValor(morador: Morador, coluna: string): string | number {
    switch (coluna) {
      case 'nome':
        return morador.pessoa.nome;
      case 'telefone':
        return morador.pessoa.telefone;
      default:
        return super.obterValor(morador, coluna);
    }
  }

  protected descrever(morador: Morador): string {
    return `o morador ${morador.pessoa.nome}`;
  }
}
