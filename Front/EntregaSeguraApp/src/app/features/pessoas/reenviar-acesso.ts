import { Component, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { Dialogos } from '@app/shared/confirmacao/dialogos';
import { AcessoApi, CadastroComAcesso } from './acesso-api';

@Component({
  selector: 'app-reenviar-acesso',
  template: `
    <button matButton="outlined" type="button" (click)="reenviar()">
      <mat-icon>key</mat-icon>
      Reenviar acesso
    </button>
  `,
  imports: [MatButton, MatIcon]
})
export class ReenviarAcesso {
  readonly cadastro = input.required<CadastroComAcesso>();
  readonly id = input.required<number>();

  private readonly acessoApi = inject(AcessoApi);
  private readonly avisos = inject(Avisos);
  private readonly dialogos = inject(Dialogos);

  protected reenviar(): void {
    this.dialogos
      .confirmar({
        titulo: 'Reenviar acesso',
        mensagem: 'Deseja gerar uma nova senha provisória e enviá-la por e-mail?',
        informacaoAdicional: 'A senha atual deixará de funcionar e as sessões abertas serão encerradas.'
      })
      .pipe(switchMap(() => this.acessoApi.reenviar(this.cadastro(), this.id())))
      .subscribe({
        next: () => this.avisos.sucesso('Os dados de acesso foram enviados por e-mail.'),
        error: erro => this.avisos.erro(erro)
      });
  }
}
