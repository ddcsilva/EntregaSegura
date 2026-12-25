import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { URL_API } from '@app/core/url-api';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { Credenciais, Sessao } from '@app/models/sessao.model';

export const URL_AUTENTICACAO = `${URL_API}/usuario/autenticacao`;

const CHAVE_DO_TOKEN = 'token';

@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  private readonly jwt = new JwtHelperService();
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
    const token = this.obterToken();

    if (!token) return null;

    try {
      if (this.jwt.isTokenExpired(token)) return null;

      const claims = this.jwt.decodeToken(token);

      return {
        nome: claims.Nome,
        email: claims.Email,
        perfil: claims.Perfil,
        deveTrocarSenha: claims.DeveTrocarSenha === true
      };
    } catch {
      // Conteúdo que não é um token: trata como não autenticado
      return null;
    }
  }
}
