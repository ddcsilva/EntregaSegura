import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { UsuarioLogado } from './sessao.model';
import { Sessao } from './sessao';

@Service()
export class UsuarioApi {
  private readonly http = inject(HttpClient);
  private readonly autenticacaoService = inject(Sessao);

  private readonly url = `${URL_API}/usuario`;

  public obterUsuarioLogado(): Observable<UsuarioLogado> {
    return this.http.get<UsuarioLogado>(`${this.url}/me`);
  }

  /** A troca invalida o token atual, por isso a API devolve um novo. */
  public alterarSenha(senhaAtual: string, novaSenha: string): Observable<void> {
    return this.http.put<{ token: string }>(`${this.url}/senha`, { senhaAtual, novaSenha }).pipe(
      tap(resposta => this.autenticacaoService.armazenarToken(resposta.token)),
      map(() => undefined)
    );
  }

  /** @returns O caminho da nova foto. */
  public atualizarFoto(foto: File): Observable<string> {
    const formulario = new FormData();
    formulario.append('foto', foto);

    return this.http.post<{ foto: string }>(`${this.url}/foto`, formulario).pipe(map(resposta => resposta.foto));
  }
}
