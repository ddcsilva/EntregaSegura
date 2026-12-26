import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { email, obrigatorio } from '@app/shared/validacao/regras';
import { MolduraDeAcesso } from './moldura-de-acesso';

@Component({
  selector: 'app-esqueci-senha',
  template: `
    <app-moldura-de-acesso>
      @if (enviado()) {
        <div role="status">
          <h1>Verifique seu e-mail</h1>
        </div>
        <p>
          Se o endereço estiver cadastrado, você vai receber uma senha provisória. Entre com ela e crie uma nova. Não
          chegou? Confira a caixa de spam.
        </p>
        <a matButton="filled" class="entrar voltar" routerLink="/login">Voltar para o login</a>
      } @else {
        <h1>Esqueci minha senha</h1>
        <p>Enviamos uma senha provisória para o seu e-mail cadastrado.</p>

        <form [formRoot]="formulario">
          <mat-form-field appearance="outline" floatLabel="always" subscriptSizing="dynamic">
            <mat-label>E-mail cadastrado</mat-label>
            <input matInput type="email" autocomplete="email" [formField]="formulario.email" />
            <mat-error>{{ formulario.email().errors()[0]?.message }}</mat-error>
          </mat-form-field>

          <button class="entrar" matButton="filled" type="submit" [disabled]="formulario().submitting()">
            @if (formulario().submitting()) {
              <mat-spinner matButtonIcon diameter="20" aria-label="Enviando" />
            }
            Enviar instruções
          </button>
          <a matButton routerLink="/login">Voltar para o login</a>
        </form>
      }
    </app-moldura-de-acesso>
  `,
  imports: [
    FormField,
    FormRoot,
    MatButton,
    MatFormFieldModule,
    MatInput,
    MatProgressSpinner,
    MolduraDeAcesso,
    RouterLink
  ]
})
export class EsqueciSenha {
  private readonly avisos = inject(Avisos);
  private readonly usuarioApi = inject(UsuarioApi);

  protected readonly enviado = signal(false);

  protected readonly formulario = form(
    signal({ email: '' }),
    campos => {
      obrigatorio(campos.email);
      email(campos.email);
    },
    { submission: { action: () => this.enviar() } }
  );

  private async enviar(): Promise<undefined> {
    try {
      await firstValueFrom(this.usuarioApi.solicitarRecuperacaoDeSenha(this.formulario().value().email), {
        defaultValue: undefined
      });
      this.enviado.set(true);
    } catch (erro) {
      this.avisos.erro(erro);
    }
  }
}
