import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Funcionario } from './funcionario.model';
import { FuncionariosApi } from './funcionarios-api';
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
  selector: 'app-funcionarios',
  templateUrl: './lista-de-funcionarios.html',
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
export class ListaDeFuncionarios extends ListaBase<Funcionario> {
  public readonly colunas = ['nome', 'telefone', 'cargo', 'nomeCondominio', 'acoes'];

  protected readonly service = inject(FuncionariosApi);

  protected override obterValor(funcionario: Funcionario, coluna: string): string | number {
    switch (coluna) {
      case 'nome':
        return funcionario.pessoa.nome;
      case 'telefone':
        return funcionario.pessoa.telefone;
      default:
        return super.obterValor(funcionario, coluna);
    }
  }

  protected descrever(funcionario: Funcionario): string {
    return `o funcionário ${funcionario.pessoa.nome}`;
  }
}
