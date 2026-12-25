import { Component, inject, signal } from '@angular/core';
import { form, validate } from '@angular/forms/signals';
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
    <app-moldura-de-formulario icone="lock" [tela]="tela">
      @if (senhaProvisoria) {
        <p class="aviso" role="status">Sua senha é provisória. Crie uma nova para começar a usar o sistema.</p>
      }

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
      <app-campo-de-texto
        rotulo="Confirme a nova senha"
        tipo="password"
        autocomplete="new-password"
        [campo]="formulario.confirmacao"
      />
    </app-moldura-de-formulario>
  `,
  styles: `
    .aviso {
      margin-bottom: 1rem;
      padding: 12px;
      border-left: 4px solid var(--mat-sys-primary);
      background: #e8f0fa;
    }
  `,
  imports: [CampoDeTexto, MolduraDeFormulario]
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

  protected readonly tela: TelaDeFormulario<typeof VAZIO> = {
    formulario: this.formulario,
    titulo: signal('Alterar Senha'),
    rotaDeVolta: '/entregas',
    alterado: signal(false),
    somenteLeitura: signal(false),
    limpar: () => this.formulario().reset(VAZIO)
  };

  private async salvar(): Promise<undefined> {
    const { senhaAtual, novaSenha } = this.formulario().value();

    try {
      await firstValueFrom(this.usuarioApi.alterarSenha(senhaAtual, novaSenha), { defaultValue: undefined });
      this.avisos.sucesso('Senha alterada com sucesso!');
      this.router.navigateByUrl('/entregas');
    } catch (erro) {
      this.avisos.erro(erro);
    }
  }
}
