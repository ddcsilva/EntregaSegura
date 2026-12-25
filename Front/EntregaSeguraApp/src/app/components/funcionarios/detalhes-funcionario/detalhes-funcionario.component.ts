import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Condominio } from '@app/models/condominio.model';
import { CargoFuncionario } from '@app/models/enums/cargo-funcionario.enum';
import { Funcionario } from '@app/models/funcionario.model';
import { CondominioService } from '@app/services/condominio.service';
import { FuncionarioService } from '@app/services/funcionario.service';
import { FormularioDePessoaComponent } from '@app/shared/components/formulario-de-pessoa.component';
import { paraDataIso } from '@app/shared/helpers/datas';

@Component({
    selector: 'app-detalhes-funcionario',
    templateUrl: './detalhes-funcionario.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class DetalhesFuncionarioComponent extends FormularioDePessoaComponent<Funcionario> implements OnInit {
  public readonly rotaDaLista = '/funcionarios';
  public readonly cargos = Object.values(CargoFuncionario);
  public readonly hoje = new Date();
  public condominios: Condominio[] = [];

  protected readonly tituloDeCriacao = 'Novo Funcionário';
  protected readonly service = inject(FuncionarioService);
  private readonly condominioService = inject(CondominioService);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => this.condominios = condominios);
  }

  protected criarFormulario(): FormGroup {
    return this.formBuilder.group({
      condominioId: ['', Validators.required],
      pessoa: this.criarGrupoPessoa(),
      cargo: ['', Validators.required],
      dataAdmissao: [null, Validators.required],
      dataDemissao: [null]
    });
  }

  protected override obterDados(): Partial<Funcionario> {
    const dados = this.formulario.getRawValue();

    return {
      ...dados,
      dataAdmissao: paraDataIso(dados.dataAdmissao),
      dataDemissao: paraDataIso(dados.dataDemissao)
    };
  }
}
