import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Condominio } from '@app/models/condominio.model';
import { CondominioService } from '@app/services/condominio.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { AutenticacaoService } from '@app/services/autenticacao.service';

@Component({
    selector: 'app-condominios',
    templateUrl: './condominios.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
