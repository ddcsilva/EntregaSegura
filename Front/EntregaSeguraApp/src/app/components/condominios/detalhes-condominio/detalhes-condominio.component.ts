import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';
import { Condominio } from '@app/models/condominio.model';
import { CondominioService } from '@app/services/condominio.service';
import { UnidadeService } from '@app/services/unidade.service';
import { FormularioBaseComponent } from '@app/shared/components/formulario-base.component';
import { ESTADOS } from '@app/shared/config/estados';
import { LIMITES_DO_CONDOMINIO } from '@app/shared/config/limites-do-condominio';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { CepService, EnderecoDoCep } from '@app/shared/services/cep.service';
import { MolduraFormularioComponent } from '../../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';
import { MatMiniFabButton } from '@angular/material/button';
import { MatSelect, MatOption } from '@angular/material/select';

@Component({
    selector: 'app-detalhes-condominio',
    templateUrl: './detalhes-condominio.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatFormField, MatLabel, MatInput, MatIcon, MatSuffix, MatError, NgxMaskDirective, MatMiniFabButton, MatSelect, MatOption]
})
export class DetalhesCondominioComponent extends FormularioBaseComponent<Condominio> {
  public readonly rotaDaLista = '/condominios';
  public readonly estados = ESTADOS;

  protected readonly tituloDeCriacao = 'Novo Condomínio';
  protected readonly service = inject(CondominioService);
  private readonly unidadeService = inject(UnidadeService);
  private readonly cepService = inject(CepService);
  private ultimoCep = '';

  /** Ao sair do campo, só busca um CEP novo, para não desfazer ajustes feitos no endereço. */
  public buscarCepAlterado(): void {
    if (this.formulario.get('cep')?.value !== this.ultimoCep) this.buscarCep();
  }

  public buscarCep(): void {
    const campo = this.formulario.get('cep');

    if (!campo?.value || campo.invalid) return;

    this.ultimoCep = campo.value;

    this.cepService.buscarPorCep(campo.value).subscribe({
      next: endereco => this.preencherEndereco(endereco),
      error: () => this.mensagens.erro('Não foi possível buscar o CEP. Preencha o endereço manualmente.')
    });
  }

  protected criarFormulario(): FormGroup {
    const { blocos, andares, unidadesPorAndar } = LIMITES_DO_CONDOMINIO;
    const texto = (maximo: number) => ['', [Validators.required, Validators.minLength(2), Validators.maxLength(maximo)]];
    const inteiro = (maximo: number) => ['', [Validators.required, ValidadorCampos.inteiroEntre(1, maximo)]];

    return this.formBuilder.group({
      nome: texto(100),
      cnpj: ['', [Validators.required, ValidadorCampos.cnpj]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      telefone: ['', [Validators.required, ValidadorCampos.telefone]],
      cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      logradouro: texto(100),
      numero: inteiro(9999),
      bairro: texto(50),
      cidade: texto(50),
      estado: ['', Validators.required],
      quantidadeBlocos: inteiro(blocos),
      quantidadeAndares: inteiro(andares),
      quantidadeUnidades: inteiro(unidadesPorAndar)
    });
  }

  protected override preencher(condominio: Condominio): void {
    super.preencher(condominio);
    this.ultimoCep = condominio.cep;
  }

  protected descrever(condominio: Condominio): string {
    return condominio.nome;
  }

  protected override aoSalvar(condominio: Condominio): void {
    if (this.novo) this.oferecerCriacaoDeUnidades(condominio);
  }

  private preencherEndereco(endereco: EnderecoDoCep): void {
    if (endereco.erro) {
      this.mensagens.erro('CEP não encontrado!');
      return;
    }

    // CEPs únicos de cidades pequenas vêm sem logradouro e bairro
    this.formulario.patchValue({
      logradouro: endereco.logradouro ?? '',
      bairro: endereco.bairro ?? '',
      cidade: endereco.localidade,
      estado: endereco.uf
    });
  }

  private oferecerCriacaoDeUnidades(condominio: Condominio): void {
    const { quantidadeBlocos, quantidadeAndares, quantidadeUnidades } = condominio;
    const total = quantidadeBlocos * quantidadeAndares * quantidadeUnidades;

    this.dialogos.confirmar({
      titulo: 'Criação de Unidades',
      mensagem: `Deseja criar agora as ${total} unidades do condomínio "${condominio.nome}"?`,
      informacaoAdicional: `São ${quantidadeBlocos} bloco(s), com ${quantidadeAndares} andar(es) e ${quantidadeUnidades} unidade(s) por andar. Também é possível cadastrar as unidades depois, uma a uma.`
    }).pipe(switchMap(() => this.unidadeService.adicionarEmMassa({
      condominioId: condominio.id,
      quantidadeBlocos,
      quantidadeAndaresPorBloco: quantidadeAndares,
      quantidadeUnidadesPorAndar: quantidadeUnidades
    }))).subscribe({
      next: () => this.mensagens.sucesso('Unidades criadas com sucesso!'),
      error: erro => this.mensagens.erro(erro)
    });
  }
}
