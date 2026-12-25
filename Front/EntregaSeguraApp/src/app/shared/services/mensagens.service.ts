import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

/** Único ponto de exibição de mensagens. As telas só repassam o erro recebido. */
@Injectable({ providedIn: 'root' })
export class MensagensService {
  constructor(private readonly toastr: ToastrService) { }

  public sucesso(mensagem: string): void {
    this.toastr.success(mensagem, 'Sucesso!');
  }

  public aviso(mensagem: string): void {
    this.toastr.warning(mensagem, 'Atenção!');
  }

  public erro(erro: unknown): void {
    for (const mensagem of this.extrairMensagens(erro)) {
      this.toastr.error(mensagem, 'Houve um erro!');
    }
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
