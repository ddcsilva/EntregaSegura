import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SessaoEncerrada } from '@app/core/api/sessao-encerrada';
import { Aviso, AvisoFlutuante } from './aviso-flutuante';

const DURACAO = 5_000;
const DURACAO_DO_ERRO = 10_000;

/** Único ponto de exibição de mensagens. As telas só repassam o erro recebido. Um aviso novo substitui o anterior. */
@Service()
export class Avisos {
  private readonly snackBar = inject(MatSnackBar);

  public sucesso(mensagem: string): void {
    this.exibir({ tipo: 'sucesso', titulo: 'Sucesso!', mensagens: [mensagem] });
  }

  public aviso(mensagem: string): void {
    this.exibir({ tipo: 'atencao', titulo: 'Atenção!', mensagens: [mensagem] });
  }

  public erro(erro: unknown): void {
    if (erro instanceof SessaoEncerrada) return;

    this.exibir({ tipo: 'erro', titulo: 'Houve um erro!', mensagens: this.extrairMensagens(erro) });
  }

  private exibir(aviso: Aviso): void {
    this.snackBar.openFromComponent(AvisoFlutuante, {
      data: aviso,
      duration: aviso.tipo === 'erro' ? DURACAO_DO_ERRO : DURACAO,
      panelClass: ['aviso-flutuante', `aviso-${aviso.tipo}`],
      politeness: aviso.tipo === 'erro' ? 'assertive' : 'polite',
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  private extrairMensagens(erro: unknown): string[] {
    if (typeof erro === 'string') return [erro];

    if (erro instanceof HttpErrorResponse) {
      if (erro.status === 0) {
        return ['Nosso serviço está temporariamente indisponível. Tente novamente mais tarde.'];
      }

      if (Array.isArray(erro.error?.errors) && erro.error.errors.length > 0) {
        return erro.error.errors;
      }
    }

    return ['Não foi possível concluir a operação. Tente novamente.'];
  }
}
