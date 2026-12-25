import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EMPTY, Observable, catchError, switchMap } from 'rxjs';
import { Condominio } from '@app/models/condominio.model';
import { Morador } from '@app/models/morador.model';
import { Unidade } from '@app/models/unidade.model';
import { CondominioService } from '@app/services/condominio.service';
import { MoradorService } from '@app/services/morador.service';
import { UnidadeService } from '@app/services/unidade.service';
import { FormularioDePessoaComponent } from '@app/shared/components/formulario-de-pessoa.component';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { MolduraFormularioComponent } from '../../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CamposPessoaComponent } from '../../../shared/components/campos-pessoa/campos-pessoa.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-detalhes-morador',
    templateUrl: './detalhes-morador.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatButton, MatIcon, CamposPessoaComponent, MatFormField, MatLabel, MatSelect, MatOption, MatSuffix, MatError, MatInput]
})
export class DetalhesMoradorComponent extends FormularioDePessoaComponent<Morador> implements OnInit {
  public readonly rotaDaLista = '/moradores';
  public condominios: Condominio[] = [];
  public unidades: Unidade[] = [];

  protected readonly tituloDeCriacao = 'Novo Morador';
  protected readonly service = inject(MoradorService);
  private readonly condominioService = inject(CondominioService);
  private readonly unidadeService = inject(UnidadeService);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.condominioService.obterTodos(), condominios => this.condominios = condominios);

    this.formulario.get('condominioId')?.valueChanges
      .pipe(switchMap(condominioId => this.trocarCondominio(condominioId)))
      .subscribe(unidades => this.unidades = unidades);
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
