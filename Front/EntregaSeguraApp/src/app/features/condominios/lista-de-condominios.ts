import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Condominio } from './condominio.model';
import { CondominiosApi } from './condominios-api';
import { ListaBase } from '@app/core/cadastro/lista-base';
import { Perfil } from '@app/core/sessao/perfil';
import { Sessao } from '@app/core/sessao/sessao';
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
  selector: 'app-condominios',
  templateUrl: './lista-de-condominios.html',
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
export class ListaDeCondominios extends ListaBase<Condominio> {
  public readonly colunas = ['nome', 'telefone', 'bairro', 'cidade', 'estado', 'acoes'];

  protected readonly service = inject(CondominiosApi);

  /** O síndico só edita o próprio condomínio. */
  public readonly podeCriarEExcluir = inject(Sessao).possuiPerfil(Perfil.Administrador);

  protected descrever(condominio: Condominio): string {
    return `o condomínio ${condominio.nome}`;
  }
}
