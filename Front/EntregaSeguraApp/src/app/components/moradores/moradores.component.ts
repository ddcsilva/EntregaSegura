import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Morador } from '@app/models/morador.model';
import { MoradorService } from '@app/services/morador.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';

@Component({
    selector: 'app-moradores',
    templateUrl: './moradores.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
