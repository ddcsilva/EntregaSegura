import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, linkedSignal, Service } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { Sessao } from './sessao';
import { UsuarioLogado } from './sessao.model';

const URL = `${URL_API}/usuario`;

@Service()
export class UsuarioApi {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(Sessao);

  /** Foto trocada nesta sessão, para o menu e o perfil mostrarem na hora. Não passa para a próxima pessoa a entrar. */
  private readonly fotoSobrescrita = linkedSignal<string | undefined, string | null | undefined>({
    source: () => this.sessao.usuario()?.email,
    computation: () => undefined
  });

  public readonly fotoAtual = this.fotoSobrescrita.asReadonly();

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

  public solicitarRecuperacaoDeSenha(email: string): Observable<void> {
    return this.http.post<void>(`${URL}/esqueci-senha`, { email });
  }

  /** @returns O caminho da nova foto. */
  public atualizarFoto(foto: File): Observable<string> {
    const formulario = new FormData();
    formulario.append('foto', foto);

    return this.http.post<{ foto: string }>(`${URL}/foto`, formulario).pipe(
      map(resposta => resposta.foto),
      tap(caminho => this.fotoSobrescrita.set(caminho))
    );
  }

  public removerFoto(): Observable<void> {
    return this.http.delete<void>(`${URL}/foto`).pipe(tap(() => this.fotoSobrescrita.set(null)));
  }
}
