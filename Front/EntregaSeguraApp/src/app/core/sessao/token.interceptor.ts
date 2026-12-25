import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessaoEncerrada } from '@app/core/api/sessao-encerrada';
import { URL_API } from '@app/core/api/url-api';
import { ROTA_ALTERAR_SENHA } from './autenticacao.guard';
import { Sessao, URL_AUTENTICACAO } from './sessao';

export const tokenInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  // O token só pode ir para a nossa API, nunca para serviços de terceiros como o ViaCEP
  if (!requisicao.url.startsWith(`${URL_API}/`) || requisicao.url === URL_AUTENTICACAO) return proximo(requisicao);

  const sessao = inject(Sessao);
  const router = inject(Router);
  const token = sessao.token();
  const autenticada = token ? requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : requisicao;

  return proximo(autenticada).pipe(
    catchError((erro: unknown) => {
      if (erro instanceof HttpErrorResponse) {
        if (erro.status === 401) {
          // Uma resposta atrasada, de um token já trocado, não pode encerrar a sessão nova
          if (sessao.token() === token) sessao.encerrar();
          return throwError(() => new SessaoEncerrada());
        }

        if (erro.status === 403 && erro.error?.codigo === 'SENHA_PROVISORIA') router.navigateByUrl(ROTA_ALTERAR_SENHA);
      }

      return throwError(() => erro);
    })
  );
};
