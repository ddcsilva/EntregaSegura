import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { URL_API } from '@app/core/url-api';
import { ROTA_ALTERAR_SENHA } from '@app/helpers/guards/autenticacao.guard';
import { AutenticacaoService, URL_AUTENTICACAO } from '@app/services/autenticacao.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(
    private readonly autenticacaoService: AutenticacaoService,
    private readonly router: Router
  ) { }

  intercept(requisicao: HttpRequest<unknown>, proximo: HttpHandler): Observable<HttpEvent<unknown>> {
    // O token só pode ir para a nossa API, nunca para serviços de terceiros como o ViaCEP
    if (!requisicao.url.startsWith(`${URL_API}/`) || requisicao.url === URL_AUTENTICACAO) {
      return proximo.handle(requisicao);
    }

    const token = this.autenticacaoService.obterToken();
    const autenticada = token ? requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : requisicao;

    // O erro segue adiante para que a tela encerre o carregamento e mostre a mensagem
    return proximo.handle(autenticada).pipe(tap({ error: erro => this.tratarFaltaDeAcesso(erro) }));
  }

  private tratarFaltaDeAcesso(erro: unknown): void {
    if (!(erro instanceof HttpErrorResponse)) return;

    if (erro.status === 401) {
      this.autenticacaoService.sair();
    } else if (erro.status === 403 && erro.error?.codigo === 'SENHA_PROVISORIA') {
      this.router.navigate([ROTA_ALTERAR_SENHA]);
    }
  }
}
