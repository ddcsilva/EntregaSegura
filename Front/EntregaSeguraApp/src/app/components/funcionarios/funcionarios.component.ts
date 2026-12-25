import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Funcionario } from '@app/models/funcionario.model';
import { FuncionarioService } from '@app/services/funcionario.service';
import { ListaBaseComponent } from '@app/shared/components/lista-base.component';

@Component({
    selector: 'app-funcionarios',
    templateUrl: './funcionarios.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
