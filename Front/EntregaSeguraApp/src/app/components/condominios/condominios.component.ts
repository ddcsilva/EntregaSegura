import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { CondominioService } from '@app/services/condominio.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { AutenticacaoService } from '@app/services/autenticacao.service';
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
    selector: 'app-condominios',
    templateUrl: './condominios.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, FormatarTelefonePipe]
})
export class CondominiosComponent extends ListaBaseComponent<Condominio> {
  public readonly colunas = ['nome', 'telefone', 'bairro', 'cidade', 'estado', 'acoes'];

  protected readonly service = inject(CondominioService);

  /** O síndico só edita o próprio condomínio. */
  public readonly podeCriarEExcluir = inject(AutenticacaoService).possuiPerfil(PerfilUsuario.Administrador);

  protected descrever(condominio: Condominio): string {
    return `o condomínio ${condominio.nome}`;
  }
}
