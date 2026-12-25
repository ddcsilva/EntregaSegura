import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { lerToken } from '@app/core/ler-token';
import { URL_API } from '@app/core/url-api';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { Credenciais, Sessao } from '@app/models/sessao.model';

export const URL_AUTENTICACAO = `${URL_API}/usuario/autenticacao`;

const CHAVE_DO_TOKEN = 'token';

@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  private readonly sessaoAtual = new BehaviorSubject<Sessao | null>(this.lerSessao());

  public readonly sessao$ = this.sessaoAtual.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) { }

  public get sessao(): Sessao | null {
    return this.sessaoAtual.value;
  }

  public autenticar(credenciais: Credenciais): Observable<void> {
    return this.http.post<{ token: string }>(URL_AUTENTICACAO, credenciais).pipe(
      tap(resposta => this.armazenarToken(resposta.token)),
      map(() => undefined)
    );
  }

  public estaAutenticado(): boolean {
    return this.lerSessao() !== null;
  }

  public possuiPerfil(...perfis: PerfilUsuario[]): boolean {
    return this.sessao !== null && perfis.includes(this.sessao.perfil);
  }

  public obterToken(): string | null {
    return localStorage.getItem(CHAVE_DO_TOKEN);
  }

  public armazenarToken(token: string): void {
    localStorage.setItem(CHAVE_DO_TOKEN, token);
    this.sessaoAtual.next(this.lerSessao());
  }

  public sair(): void {
    localStorage.removeItem(CHAVE_DO_TOKEN);
    this.sessaoAtual.next(null);
    this.router.navigate(['/login']);
  }

  private lerSessao(): Sessao | null {
    const claims = lerToken(this.obterToken() ?? '');

    if (!claims || Number(claims['exp']) * 1000 <= Date.now()) return null;

    return {
      nome: String(claims['Nome']),
      email: String(claims['Email']),
      perfil: claims['Perfil'] as PerfilUsuario,
      deveTrocarSenha: claims['DeveTrocarSenha'] === true
    };
  }
}
