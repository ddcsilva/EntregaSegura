import { Component, inject, input, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { Sessao } from '@app/core/sessao/sessao';
import { MolduraDeAcesso } from './moldura-de-acesso';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [
    FormField,
    FormRoot,
    MatButton,
    MatFormFieldModule,
    MatIcon,
    MatIconButton,
    MatInput,
    MatProgressSpinner,
    MolduraDeAcesso,
    RouterLink
  ]
})
export class Login {
  /** Página que a pessoa tentou abrir. Vem do endereço, com o nome da constante VOLTAR_PARA. */
  readonly voltarPara = input<string>();

  private readonly avisos = inject(Avisos);
  private readonly router = inject(Router);
  private readonly sessao = inject(Sessao);

  protected readonly mostrarSenha = signal(false);

  protected readonly formulario = form(
    signal({ login: '', senha: '' }),
    campos => {
      required(campos.login, { message: 'Por favor, insira seu e-mail ou usuário.' });
      required(campos.senha, { message: 'Por favor, insira sua senha.' });
    },
    { submission: { action: () => this.entrar() } }
  );

  private async entrar(): Promise<undefined> {
    try {
      await firstValueFrom(this.sessao.autenticar(this.formulario().value()), { defaultValue: undefined });
      this.router.navigateByUrl(paginaInterna(this.voltarPara()));
    } catch (erro) {
      // Mantém o login digitado, para corrigir só a senha
      this.formulario.senha().reset('');
      this.avisos.erro(erro);
    }
  }
}

/** Qualquer pessoa pode montar um link com este parâmetro, então ele nunca pode levar para outro site. */
export function paginaInterna(endereco: string | undefined): string {
  return endereco && /^\/(?![/\\])/.test(endereco) ? endereco : '/';
}
