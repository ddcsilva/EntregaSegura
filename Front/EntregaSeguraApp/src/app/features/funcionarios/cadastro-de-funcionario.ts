import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Condominio } from '@app/features/condominios';
import { Cargo } from './cargo';
import { Funcionario } from './funcionario.model';
import { CondominiosApi } from '@app/features/condominios';
import { FuncionariosApi } from './funcionarios-api';
import { FormularioDePessoa } from '@app/features/pessoas';
import { paraDataIso } from '@app/shared/datas/datas';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CamposDePessoa } from '@app/features/pessoas';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';

@Component({
  selector: 'app-detalhes-funcionario',
  templateUrl: './cadastro-de-funcionario.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MolduraDeFormulario,
    MatButton,
    MatIcon,
    CamposDePessoa,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatSuffix,
    MatError,
    MatInput,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker
  ]
})
export class CadastroDeFuncionario extends FormularioDePessoa<Funcionario> implements OnInit {
  public readonly rotaDaLista = '/funcionarios';
  public readonly cargos = Object.values(Cargo);
  public readonly hoje = new Date();
  public condominios: Condominio[] = [];

  protected readonly tituloDeCriacao = 'Novo Funcionário';
  protected readonly service = inject(FuncionariosApi);
  private readonly condominioService = inject(CondominiosApi);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => (this.condominios = condominios));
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
