import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Entrega } from './entrega.model';
import { StatusDaEntrega } from './status-da-entrega';
import { MoradorResumo } from '@app/features/moradores';
import { Transportadora } from '@app/features/transportadoras';
import { EntregasApi } from './entregas-api';
import { MoradoresApi } from '@app/features/moradores';
import { TransportadorasApi } from '@app/features/transportadoras';
import { FormularioBase } from '@app/core/cadastro/formulario-base';
import { paraDataIso } from '@app/shared/datas/datas';
import { MolduraDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-detalhes-entrega',
  templateUrl: './cadastro-de-entrega.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MolduraDeFormulario,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatIcon,
    MatSuffix,
    MatError,
    MatInput,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
    DatePipe
  ]
})
export class CadastroDeEntrega extends FormularioBase<Entrega> implements OnInit {
  public readonly rotaDaLista = '/entregas';
  public readonly hoje = new Date();
  public moradores: MoradorResumo[] = [];
  public transportadoras: Transportadora[] = [];

  protected readonly tituloDeCriacao = 'Nova Entrega';
  protected readonly service = inject(EntregasApi);
  private readonly moradorService = inject(MoradoresApi);
  private readonly transportadoraService = inject(TransportadorasApi);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.moradorService.obterResumo(), moradores => (this.moradores = moradores));
    this.carregarOpcoes(
      this.transportadoraService.obterTodos(),
      transportadoras => (this.transportadoras = transportadoras)
    );
  }

  protected criarFormulario(): FormGroup {
    return this.formBuilder.group({
      transportadoraId: ['', Validators.required],
      moradorId: ['', Validators.required],
      descricao: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      dataRecebimento: [this.hoje, Validators.required]
    });
  }

  protected override preencher(entrega: Entrega): void {
    super.preencher(entrega);

    // A API recusa alterações em uma entrega já retirada
    if (entrega.status === StatusDaEntrega.Retirada) {
      this.titulo = `Detalhes: ${this.descrever(entrega)}`;
      this.formulario.disable();
    }
  }

  protected override obterDados(): Partial<Entrega> {
    const dados = this.formulario.getRawValue();
    return { ...dados, dataRecebimento: paraDataIso(dados.dataRecebimento) };
  }

  protected descrever(entrega: Entrega): string {
    return entrega.descricao;
  }
}
