import { formatDate, DatePipe } from '@angular/common';
import { Component, LOCALE_ID, inject, ChangeDetectionStrategy } from '@angular/core';
import { Entrega } from '@app/models/entrega.model';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { StatusEntrega } from '@app/models/enums/status-entrega.enum';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { EntregaService } from '@app/services/entrega.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { normalizarTexto } from '@app/shared/helpers/texto';
import { TituloComponent } from '../../shared/components/titulo/titulo.component';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow } from '@angular/material/table';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';

@Component({
    selector: 'app-entregas',
    templateUrl: './entregas.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TituloComponent, FormsModule, MatButton, RouterLink, MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatIconButton, MatTooltip, MatIcon, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, DatePipe]
})
export class EntregasComponent extends ListaBaseComponent<Entrega> {
  private readonly autenticacaoService = inject(AutenticacaoService);
  private readonly locale = inject(LOCALE_ID);

  public readonly Status = StatusEntrega;

  /** Quem registra uma entrega é funcionário do condomínio; o administrador só acompanha. */
  public readonly podeCriar = this.autenticacaoService.possuiPerfil(PerfilUsuario.Sindico, PerfilUsuario.Funcionario);
  public readonly colunas = [
    'dataRecebimento', 'nomeMorador', 'descricaoUnidade', 'status',
    ...(this.autenticacaoService.possuiPerfil(PerfilUsuario.Morador) ? [] : ['acoes'])
  ];

  protected readonly service = inject(EntregaService);

  public confirmarRetirada(entrega: Entrega): void {
    this.executar(
      this.dialogos.confirmar({
        titulo: 'Confirmação de Retirada de Entrega',
        mensagem: `Tem certeza de que deseja confirmar a retirada da entrega pelo morador ${entrega.nomeMorador}?`,
        informacaoAdicional: `A entrega está endereçada para a ${entrega.descricaoUnidade}. Ao confirmar, o status será alterado para "Retirada" e não poderá ser revertido.`
      }),
      () => this.service.confirmarRetirada(entrega.id),
      'Retirada da entrega confirmada com sucesso!'
    );
  }

  public notificar(entrega: Entrega): void {
    this.executar(
      this.dialogos.confirmar({
        titulo: 'Confirmação de Envio de Notificação',
        mensagem: `Tem certeza de que deseja enviar uma notificação de entrega para o morador ${entrega.nomeMorador}?`,
        informacaoAdicional: `Será enviado um e-mail para ${entrega.emailMorador} informando que a entrega está disponível para retirada.`
      }),
      () => this.service.notificar(entrega.id),
      'Notificação enviada para o morador com sucesso!'
    );
  }

  protected override corresponde(entrega: Entrega, filtro: string): boolean {
    // A data é exibida como dd/mm/aaaa, então é assim que as pessoas pesquisam
    const dataExibida = formatDate(entrega.dataRecebimento, 'dd/MM/yyyy', this.locale);

    return dataExibida.includes(filtro)
      || [entrega.nomeMorador, entrega.descricaoUnidade, entrega.status].some(texto => normalizarTexto(texto).includes(filtro));
  }

  protected descrever(entrega: Entrega): string {
    return `a entrega "${entrega.descricao}" de ${entrega.nomeMorador}`;
  }
}
