import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Funcionario } from '@app/models/funcionario.model';
import { FuncionarioService } from '@app/services/funcionario.service';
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
    selector: 'app-funcionarios',
    templateUrl: './funcionarios.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, FormatarTelefonePipe]
})
export class FuncionariosComponent extends ListaBaseComponent<Funcionario> {
  public readonly colunas = ['nome', 'telefone', 'cargo', 'nomeCondominio', 'acoes'];

  protected readonly service = inject(FuncionarioService);

  protected override obterValor(funcionario: Funcionario, coluna: string): string | number {
    switch (coluna) {
      case 'nome': return funcionario.pessoa.nome;
      case 'telefone': return funcionario.pessoa.telefone;
      default: return super.obterValor(funcionario, coluna);
    }
  }

  protected descrever(funcionario: Funcionario): string {
    return `o funcionário ${funcionario.pessoa.nome}`;
  }
}
