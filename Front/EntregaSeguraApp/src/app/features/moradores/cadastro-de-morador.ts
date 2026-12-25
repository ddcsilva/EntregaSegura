import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EMPTY, Observable, catchError, switchMap } from 'rxjs';
import { Condominio } from '@app/features/condominios';
import { Morador } from './morador.model';
import { Unidade } from '@app/features/unidades';
import { CondominiosApi } from '@app/features/condominios';
import { MoradoresApi } from './moradores-api';
import { UnidadesApi } from '@app/features/unidades';
import { FormularioDePessoa } from '@app/features/pessoas';
import { ValidadorCampos } from '@app/shared/formulario/validador-campos';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CamposDePessoa } from '@app/features/pessoas';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-detalhes-morador',
  templateUrl: './cadastro-de-morador.html',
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
    MatInput
  ]
})
export class CadastroDeMorador extends FormularioDePessoa<Morador> implements OnInit {
  public readonly rotaDaLista = '/moradores';
  public condominios: Condominio[] = [];
  public unidades: Unidade[] = [];

  protected readonly tituloDeCriacao = 'Novo Morador';
  protected readonly service = inject(MoradoresApi);
  private readonly condominioService = inject(CondominiosApi);
  private readonly unidadeService = inject(UnidadesApi);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => (this.condominios = condominios));

    this.formulario
      .get('condominioId')
      ?.valueChanges.pipe(switchMap(condominioId => this.trocarCondominio(condominioId)))
      .subscribe(unidades => (this.unidades = unidades));
  }

  protected criarFormulario(): FormGroup {
    return this.formBuilder.group({
      condominioId: ['', Validators.required],
      unidadeId: ['', Validators.required],
      pessoa: this.criarGrupoPessoa(),
      ramal: ['', [Validators.required, ValidadorCampos.inteiroEntre(1, 9999)]]
    });
  }

  protected override preencher(morador: Morador): void {
    super.preencher(morador);

    // Definir o condomínio limpa a unidade, então ela precisa ser informada por último
    this.formulario.patchValue({ unidadeId: morador.unidadeId });
  }

  private trocarCondominio(condominioId: number | null): Observable<Unidade[]> {
    this.unidades = [];
    this.formulario.get('unidadeId')?.reset('');

    if (!condominioId) return EMPTY;

    return this.unidadeService.obterPorCondominio(condominioId).pipe(
      catchError(erro => {
        this.mensagens.erro(erro);
        return EMPTY;
      })
    );
  }
}
