import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { URL_API } from '@app/core/url-api';
import { ROTA_ALTERAR_SENHA } from '@app/helpers/guards/autenticacao.guard';
import { AutenticacaoService, URL_AUTENTICACAO } from '@app/services/autenticacao.service';

export const tokenInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const autenticacao = inject(AutenticacaoService);
  const router = inject(Router);

  // O token só pode ir para a nossa API, nunca para serviços de terceiros como o ViaCEP
  if (!requisicao.url.startsWith(`${URL_API}/`) || requisicao.url === URL_AUTENTICACAO) return proximo(requisicao);

  const token = autenticacao.obterToken();
  const autenticada = token ? requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : requisicao;

  // O erro segue adiante para que a tela mostre a mensagem
  return proximo(autenticada).pipe(tap({
    error: erro => {
      if (!(erro instanceof HttpErrorResponse)) return;

      if (erro.status === 401) {
        autenticacao.sair();
      } else if (erro.status === 403 && erro.error?.codigo === 'SENHA_PROVISORIA') {
        router.navigate([ROTA_ALTERAR_SENHA]);
      }
    }
  }));
};
