import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { Sessao } from './sessao';
import { UsuarioLogado } from './sessao.model';

const URL = `${URL_API}/usuario`;

@Service()
export class UsuarioApi {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(Sessao);

  /** Chame em um contexto de injeção, como o campo de um componente. */
  public obterUsuarioLogado(): HttpResourceRef<UsuarioLogado | undefined> {
    return httpResource<UsuarioLogado>(() => `${URL}/me`);
  }

  /** A troca invalida o token atual, por isso a API devolve um novo. */
  public alterarSenha(senhaAtual: string, novaSenha: string): Observable<void> {
    return this.http.put<{ token: string }>(`${URL}/senha`, { senhaAtual, novaSenha }).pipe(
      tap(resposta => this.sessao.armazenarToken(resposta.token)),
      map(() => undefined)
    );
  }

  /** @returns O caminho da nova foto. */
  public atualizarFoto(foto: File): Observable<string> {
    const formulario = new FormData();
    formulario.append('foto', foto);

    return this.http.post<{ foto: string }>(`${URL}/foto`, formulario).pipe(map(resposta => resposta.foto));
  }
}
