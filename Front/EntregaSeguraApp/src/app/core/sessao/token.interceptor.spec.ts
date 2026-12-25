import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SessaoEncerrada } from '@app/core/api/sessao-encerrada';
import { URL_API } from '@app/core/api/url-api';
import { Avisos } from '@app/core/avisos/avisos';
import { Perfil } from './perfil';
import { Sessao, URL_AUTENTICACAO } from './sessao';
import { criarToken } from '@testes/token';
import { tokenInterceptor } from './token.interceptor';

describe('tokenInterceptor', () => {
  const token = criarToken(Perfil.Sindico);
  let http: HttpClient;
  let controlador: HttpTestingController;
  const avisar = vi.fn();
  const navegar = vi.fn();
  const navegarParaUrl = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.setItem('token', token);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: Avisos, useValue: { aviso: avisar } },
        { provide: Router, useValue: { url: '/moradores/3', navigate: navegar, navigateByUrl: navegarParaUrl } }
      ]
    });

    http = TestBed.inject(HttpClient);
    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controlador.verify();
    localStorage.clear();
  });

  it('envia o token para a própria API', () => {
    http.get(`${URL_API}/entregas`).subscribe();

    expect(controlador.expectOne(`${URL_API}/entregas`).request.headers.get('Authorization')).toBe(`Bearer ${token}`);
  });

  [
    'https://viacep.com.br/ws/01001000/json/',
    `https://outro-site.com/?destino=${URL_API}/entregas`,
    `${URL_API}.outro-site.com/entregas`
  ].forEach(url =>
    it(`não envia o token para ${url}`, () => {
      http.get(url).subscribe();

      expect(controlador.expectOne(url).request.headers.has('Authorization')).toBe(false);
    })
  );

  it('sessão expirada: um só aviso, mesmo com várias requisições, e a página atual é lembrada', () => {
    const erros: unknown[] = [];
    for (const area of ['entregas', 'moradores']) {
      http.get(`${URL_API}/${area}`).subscribe({ error: erro => erros.push(erro) });
    }

    for (const area of ['entregas', 'moradores']) {
      controlador.expectOne(`${URL_API}/${area}`).flush({}, { status: 401, statusText: 'Unauthorized' });
    }

    expect(erros).toEqual([expect.any(SessaoEncerrada), expect.any(SessaoEncerrada)]);
    expect(TestBed.inject(Sessao).token()).toBeNull();
    expect(avisar).toHaveBeenCalledTimes(1);
    expect(navegar.mock.calls).toEqual([[['/login'], { queryParams: { voltarPara: '/moradores/3' } }]]);
  });

  it('a resposta atrasada de um token já trocado não encerra a sessão nova', () => {
    http.get(`${URL_API}/entregas`).subscribe({ error: () => undefined });
    const novo = criarToken(Perfil.Administrador);
    TestBed.inject(Sessao).armazenarToken(novo);

    controlador.expectOne(`${URL_API}/entregas`).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(Sessao).token()).toBe(novo);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('não trata senha errada como sessão expirada', () => {
    let erro: HttpErrorResponse | undefined;
    http.post(URL_AUTENTICACAO, {}).subscribe({ error: e => (erro = e) });

    controlador.expectOne(URL_AUTENTICACAO).flush({ success: false }, { status: 401, statusText: 'Unauthorized' });

    expect(erro?.status).toBe(401);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('leva para a troca de senha quando a API recusa a senha provisória', () => {
    http.get(`${URL_API}/entregas`).subscribe({ error: () => undefined });

    controlador
      .expectOne(`${URL_API}/entregas`)
      .flush({ success: false, codigo: 'SENHA_PROVISORIA' }, { status: 403, statusText: 'Forbidden' });

    expect(navegarParaUrl.mock.calls).toEqual([['/alterar-senha']]);
  });

  it('mantém a sessão quando falta permissão', () => {
    http.get(`${URL_API}/funcionarios`).subscribe({ error: () => undefined });

    controlador
      .expectOne(`${URL_API}/funcionarios`)
      .flush({ success: false }, { status: 403, statusText: 'Forbidden' });

    expect(TestBed.inject(Sessao).token()).toBe(token);
    expect(navegar).not.toHaveBeenCalled();
  });
});
