import { Component, computed, inject, signal } from '@angular/core';
import { form, validate } from '@angular/forms/signals';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { Sessao } from '@app/core/sessao/sessao';
import { UsuarioApi } from '@app/core/sessao/usuario-api';
import { CampoDeTexto } from '@app/shared/formulario/campo-de-texto';
import { MolduraDeFormulario, TelaDeFormulario } from '@app/shared/formulario/moldura-de-formulario';
import { obrigatorio, senhaNova } from '@app/shared/validacao/regras';

const VAZIO = { senhaAtual: '', novaSenha: '', confirmacao: '' };

@Component({
  selector: 'app-alterar-senha',
  template: `
    <app-moldura-de-formulario
      [tela]="tela"
      [mostrarVoltar]="!senhaProvisoria"
      subtitulo="Use uma senha forte e exclusiva para proteger o acesso ao condomínio."
    >
      @if (senhaProvisoria) {
        <div class="aviso" role="status">
          <mat-icon aria-hidden="true">security</mat-icon>
          <p>Sua senha é provisória. Crie uma nova para começar a usar o sistema.</p>
        </div>
      }

      <div class="pilha">
        <app-campo-de-texto
          rotulo="Senha atual"
          tipo="password"
          autocomplete="current-password"
          [campo]="formulario.senhaAtual"
        />
        <app-campo-de-texto
          rotulo="Nova senha"
          tipo="password"
          autocomplete="new-password"
          dica="8 caracteres ou mais, com maiúscula, minúscula, número e símbolo."
          [campo]="formulario.novaSenha"
        />

        <ul class="regras" aria-label="Requisitos da senha">
          @for (regra of requisitos(); track regra.rotulo) {
            <li [class.ok]="regra.ok">
              <mat-icon aria-hidden="true">{{ regra.ok ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
              <span>{{ regra.rotulo }}</span>
            </li>
          }
        </ul>

        <app-campo-de-texto
          rotulo="Confirme a nova senha"
          tipo="password"
          autocomplete="new-password"
          [campo]="formulario.confirmacao"
        />
      </div>
    </app-moldura-de-formulario>
  `,
  styles: `
    .aviso {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding: 12px 14px;
      border-radius: var(--es-radius-md);
      border: 1px solid var(--es-status-info-border);
      background: var(--es-status-info-bg);
      color: var(--es-status-info-fg);
      font-size: 0.875rem;
      font-weight: 500;
    }

    .pilha {
      display: flex;
      flex-direction: column;
      gap: 14px;
      max-width: 480px;
    }

    .regras {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 6px 12px;
      margin: -4px 0 4px;
      padding: 12px 14px;
      list-style: none;
      border-radius: var(--es-radius-md);
      background: var(--es-bg-surface-subtle);
      border: 1px solid var(--es-border);
      font-size: 0.8125rem;
      color: var(--es-text-muted);

      li {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      li.ok {
        color: var(--es-success);
        font-weight: 500;
      }

      .mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }
  `,
  imports: [CampoDeTexto, MatIcon, MolduraDeFormulario]
})
export class AlterarSenha {
  private readonly avisos = inject(Avisos);
  private readonly router = inject(Router);
  private readonly usuarioApi = inject(UsuarioApi);

  protected readonly senhaProvisoria = inject(Sessao).usuario()?.deveTrocarSenha ?? false;

  protected readonly formulario = form(
    signal(VAZIO),
    campos => {
      obrigatorio(campos.senhaAtual);
      obrigatorio(campos.novaSenha);
      senhaNova(campos.novaSenha);
      obrigatorio(campos.confirmacao);
      validate(campos.confirmacao, ({ value, valueOf }) =>
        !value() || value() === valueOf(campos.novaSenha)
          ? undefined
          : { kind: 'diferente', message: 'As senhas não conferem.' }
      );
    },
    { submission: { action: () => this.salvar() } }
  );

  protected readonly requisitos = computed(() => {
    const senha = this.formulario.novaSenha().value();
    return [
      { rotulo: '8 caracteres ou mais', ok: senha.length >= 8 },
      { rotulo: 'Letra maiúscula', ok: /[A-Z]/.test(senha) },
      { rotulo: 'Letra minúscula', ok: /[a-z]/.test(senha) },
      { rotulo: 'Número', ok: /\d/.test(senha) },
      { rotulo: 'Símbolo (!@#$…)', ok: /[^A-Za-z0-9]/.test(senha) }
    ];
  });

  protected readonly tela: TelaDeFormulario<typeof VAZIO> = {
    formulario: this.formulario,
    titulo: signal(this.senhaProvisoria ? 'Ativar sua conta' : 'Alterar Senha'),
    rotaDeVolta: '/inicio',
    alterado: signal(false),
    somenteLeitura: signal(false),
    limpar: () => this.formulario().reset(VAZIO)
  };

  private async salvar(): Promise<undefined> {
    const { senhaAtual, novaSenha } = this.formulario().value();

    try {
      await firstValueFrom(this.usuarioApi.alterarSenha(senhaAtual, novaSenha), { defaultValue: undefined });
      this.avisos.sucesso('Senha alterada com sucesso!');
      this.router.navigateByUrl('/inicio');
    } catch (erro) {
      this.avisos.erro(erro);
    }
  }
}
