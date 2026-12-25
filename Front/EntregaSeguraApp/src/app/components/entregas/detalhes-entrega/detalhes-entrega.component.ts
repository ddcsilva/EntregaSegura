import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Entrega } from '@app/models/entrega.model';
import { StatusEntrega } from '@app/models/enums/status-entrega.enum';
import { MoradorResumo } from '@app/models/morador.model';
import { Transportadora } from '@app/models/transportadora.model';
import { EntregaService } from '@app/services/entrega.service';
import { MoradorService } from '@app/services/morador.service';
import { TransportadoraService } from '@app/services/transportadora.service';
import { FormularioBaseComponent } from '@app/shared/components/formulario-base.component';
import { paraDataIso } from '@app/shared/helpers/datas';
import { MolduraFormularioComponent } from '../../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-detalhes-entrega',
    templateUrl: './detalhes-entrega.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatFormField, MatLabel, MatSelect, MatOption, MatIcon, MatSuffix, MatError, MatInput, MatDatepickerInput, MatDatepickerToggle, MatDatepicker, DatePipe]
})
export class DetalhesEntregaComponent extends FormularioBaseComponent<Entrega> implements OnInit {
  public readonly rotaDaLista = '/entregas';
  public readonly hoje = new Date();
  public moradores: MoradorResumo[] = [];
  public transportadoras: Transportadora[] = [];

  protected readonly tituloDeCriacao = 'Nova Entrega';
  protected readonly service = inject(EntregaService);
  private readonly moradorService = inject(MoradorService);
  private readonly transportadoraService = inject(TransportadoraService);

  override ngOnInit(): void {
    super.ngOnInit();
    this.carregarOpcoes(this.moradorService.obterResumo(), moradores => this.moradores = moradores);
    this.carregarOpcoes(this.transportadoraService.obterTodos(), transportadoras => this.transportadoras = transportadoras);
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
    if (entrega.status === StatusEntrega.Retirada) {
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
