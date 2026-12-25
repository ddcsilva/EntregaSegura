import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { finalize } from 'rxjs';
import { AutenticacaoService } from '@app/services/autenticacao.service';
import { UsuarioService } from '@app/services/usuario.service';
import { obterMensagemDeErro } from '@app/shared/helpers/mensagem-de-erro';
import { ValidadorCampos } from '@app/shared/helpers/validador-campos';
import { MensagensService } from '@app/shared/services/mensagens.service';

@Component({
  selector: 'app-alterar-senha',
  templateUrl: './alterar-senha.component.html'
})
export class AlterarSenhaComponent {
  public readonly senhaProvisoria = this.autenticacaoService.sessao?.deveTrocarSenha ?? false;
  public salvando = false;
  public readonly formulario: FormGroup = this.formBuilder.group({
    senhaAtual: ['', Validators.required],
    novaSenha: ['', [Validators.required, ValidadorCampos.senhaForte]],
    confirmacao: ['', [Validators.required, ValidadorCampos.igualA('novaSenha')]]
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly spinner: NgxSpinnerService,
    private readonly mensagens: MensagensService,
    private readonly usuarioService: UsuarioService,
    private readonly autenticacaoService: AutenticacaoService
  ) {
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
    this.spinner.show();

    this.usuarioService.alterarSenha(senhaAtual, novaSenha).pipe(finalize(() => {
      this.salvando = false;
      this.spinner.hide();
    })).subscribe({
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
