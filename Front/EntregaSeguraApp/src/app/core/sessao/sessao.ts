import { HttpClient } from '@angular/common/http';
import { computed, DOCUMENT, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import { URL_API } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { lerToken } from './ler-token';
import { Perfil } from './perfil';
import { Credenciais, DadosDaSessao } from './sessao.model';

export const URL_AUTENTICACAO = `${URL_API}/usuario/autenticacao`;
export const ROTA_DE_LOGIN = '/login';

/** Parâmetro do endereço de login com a página que a pessoa tentou abrir. */
export const VOLTAR_PARA = 'voltarPara';

const CHAVE_DO_TOKEN = 'token';

@Service()
export class Sessao {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly avisos = inject(Avisos);
  private readonly janela = inject(DOCUMENT).defaultView;

  private readonly tokenAtual = signal(localStorage.getItem(CHAVE_DO_TOKEN));

  public readonly token = this.tokenAtual.asReadonly();
  public readonly usuario = computed(() => interpretar(this.tokenAtual()));

  constructor() {
    // O navegador só avisa as outras abas, nunca a que fez a mudança
    this.janela?.addEventListener('storage', evento => {
      if (evento.key === CHAVE_DO_TOKEN || evento.key === null) this.acompanharOutraAba();
    });
  }

  public autenticar(credenciais: Credenciais): Observable<void> {
    return this.http.post<{ token: string }>(URL_AUTENTICACAO, credenciais).pipe(
      tap(resposta => this.armazenarToken(resposta.token)),
      map(() => undefined)
    );
  }

  public estaAutenticado(): boolean {
    return (this.usuario()?.expiraEm ?? 0) > Date.now();
  }

  public possuiPerfil(...perfis: Perfil[]): boolean {
    const usuario = this.usuario();
    return usuario !== null && perfis.includes(usuario.perfil);
  }

  public armazenarToken(token: string): void {
    localStorage.setItem(CHAVE_DO_TOKEN, token);
    this.tokenAtual.set(token);
  }

  public sair(): void {
    this.esquecerToken();
    this.router.navigateByUrl(ROTA_DE_LOGIN);
  }

  /** Chamado quando a API recusa o token. Várias recusas seguidas geram um só aviso. */
  public encerrar(): void {
    if (this.tokenAtual() === null) return;

    this.esquecerToken();
    this.avisos.aviso('Sua sessão terminou. Entre novamente para continuar.');
    this.router.navigate([ROTA_DE_LOGIN], { queryParams: { [VOLTAR_PARA]: this.router.url } });
  }

  private esquecerToken(): void {
    localStorage.removeItem(CHAVE_DO_TOKEN);
    this.tokenAtual.set(null);
  }

  private acompanharOutraAba(): void {
    const anterior = this.usuario()?.email;
    this.tokenAtual.set(localStorage.getItem(CHAVE_DO_TOKEN));
    const atual = this.usuario()?.email;

    if (atual === anterior) return;

    if (atual) {
      // Entrou outra pessoa: nada do que está na tela pertence a ela
      this.janela?.location.reload();
    } else {
      this.router.navigateByUrl(ROTA_DE_LOGIN);
    }
  }
}

function interpretar(token: string | null): DadosDaSessao | null {
  const claims = lerToken(token ?? '');

  return (
    claims && {
      nome: String(claims['Nome']),
      email: String(claims['Email']),
      perfil: claims['Perfil'] as Perfil,
      deveTrocarSenha: claims['DeveTrocarSenha'] === true,
      expiraEm: Number(claims['exp']) * 1000
    }
  );
}
