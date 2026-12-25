import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { UsuarioService } from '@app/services/usuario.service';
import { obterMensagemDeErro } from '@app/shared/helpers/mensagem-de-erro';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { MensagensService } from '@app/shared/services/mensagens.service';
import { MolduraFormularioComponent } from '../../shared/components/moldura-formulario/moldura-formulario.component';
import { MatFormField, MatLabel, MatError, MatHint } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-alterar-senha',
    templateUrl: './alterar-senha.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MolduraFormularioComponent, MatFormField, MatLabel, MatInput, MatError, MatHint]
})
export class AlterarSenhaComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly mensagens = inject(MensagensService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly autenticacaoService = inject(AutenticacaoService);

  public readonly senhaProvisoria = this.autenticacaoService.sessao?.deveTrocarSenha ?? false;
  public salvando = false;
  public readonly formulario: FormGroup = this.formBuilder.group({
    senhaAtual: ['', Validators.required],
    novaSenha: ['', [Validators.required, ValidadorCampos.senhaForte]],
    confirmacao: ['', [Validators.required, ValidadorCampos.igualA('novaSenha')]]
  });

  constructor() {
    // A confirmação precisa ser conferida de novo quando a senha muda
    this.formulario.get('novaSenha')?.valueChanges.subscribe(() => this.formulario.get('confirmacao')?.updateValueAndValidity());
  }

  public salvar(): void {
    if (this.salvando) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { senhaAtual, novaSenha } = this.formulario.value;

    this.salvando = true;

    this.usuarioService.alterarSenha(senhaAtual, novaSenha).pipe(finalize(() => this.salvando = false)).subscribe({
      next: () => {
        this.mensagens.sucesso('Senha alterada com sucesso!');
        this.router.navigate(['/entregas']);
      },
      error: erro => this.mensagens.erro(erro)
    });
  }

  public limpar(): void {
    this.formulario.reset({ senhaAtual: '', novaSenha: '', confirmacao: '' });
  }

  public erroDe(campo: string): string {
    return obterMensagemDeErro(this.formulario.get(campo));
  }
}
