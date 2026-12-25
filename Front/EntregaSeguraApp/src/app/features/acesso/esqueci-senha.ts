import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { email, obrigatorio } from '@app/shared/validacao/regras';

@Component({
  selector: 'app-esqueci-senha',
  template: `
    <main class="acesso">
      <section class="acesso__institucional" aria-label="Sobre o EntregaSegura">
        <div class="acesso__marca">
          <img src="/assets/imagens/entrega-segura-logo.png" alt="" class="acesso__logo" />
          <span class="acesso__nome">EntregaSegura</span>
        </div>
        <div class="acesso__destaque">
          <h2 class="acesso__headline">Recupere seu acesso com segurança.</h2>
          <p class="acesso__descricao">
            Enviaremos uma senha provisória para o e-mail cadastrado. Ao entrar novamente, você definirá uma nova senha
            pessoal.
          </p>
        </div>
        <p class="acesso__rodape">Portaria · Síndico · Morador · Administração</p>
      </section>

      <section class="acesso__painel">
        <div class="acesso__card">
          <div class="acesso__marca-mobile">
            <img src="/assets/imagens/entrega-segura-logo.png" alt="" class="acesso__logo" />
            <span class="acesso__nome-escuro">EntregaSegura</span>
          </div>

          @if (enviado()) {
            <div class="confirmacao" role="status">
              <span class="confirmacao__icone" aria-hidden="true">
                <mat-icon>mark_email_read</mat-icon>
              </span>
              <h1 class="acesso__titulo">Verifique seu e-mail</h1>
              <p class="acesso__subtitulo">
                Se o endereço informado estiver cadastrado e ativo no sistema, enviamos uma nova senha provisória para
                você acessar sua conta.
              </p>
              <a matButton="filled" routerLink="/login" class="acesso__botao">Voltar para o login</a>
            </div>
          } @else {
            <h1 class="acesso__titulo">Esqueci minha senha</h1>
            <p class="acesso__subtitulo">Informe seu e-mail cadastrado para receber uma senha provisória.</p>

            <form class="acesso__form" [formRoot]="formulario">
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>E-mail cadastrado</mat-label>
                <input matInput type="email" autocomplete="email" [formField]="formulario.email" />
                <mat-error>{{ formulario.email().errors()[0]?.message }}</mat-error>
              </mat-form-field>

              <button class="acesso__botao" matButton="filled" type="submit" [disabled]="formulario().submitting()">
                @if (formulario().submitting()) {
                  <mat-spinner matButtonIcon diameter="20" aria-label="Enviando" />
                }
                Enviar instruções
              </button>

              <a matButton routerLink="/login">Voltar para o login</a>
            </form>
          }
        </div>
      </section>
    </main>
  `,
  styleUrl: './login.scss',
  styles: `
    .confirmacao {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .confirmacao__icone {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 52px;
      margin-bottom: 4px;
      border-radius: 50%;
      background: var(--es-primary-soft);
      color: var(--es-primary);
    }

    .confirmacao a {
      margin-top: 12px;
    }
  `,
  imports: [FormField, FormRoot, MatButton, MatFormFieldModule, MatIcon, MatInput, MatProgressSpinner, RouterLink]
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
