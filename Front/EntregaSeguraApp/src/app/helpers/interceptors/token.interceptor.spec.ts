import { HTTP_INTERCEPTORS, HttpClient, HttpErrorResponse, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { URL_API } from '@app/core/url-api';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { AutenticacaoService, URL_AUTENTICACAO } from '@app/services/autenticacao.service';
import { criarToken } from '../../../testes/token';
import { TokenInterceptor } from './token.interceptor';

describe('TokenInterceptor', () => {
  const token = criarToken(PerfilUsuario.Sindico);
  let http: HttpClient;
  let controlador: HttpTestingController;
  let navegar: jasmine.Spy;

  beforeEach(() => {
    localStorage.setItem('token', token);

    TestBed.configureTestingModule({
    imports: [RouterTestingModule],
    providers: [{ provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true }, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});

    http = TestBed.inject(HttpClient);
    controlador = TestBed.inject(HttpTestingController);
    navegar = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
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
  ].forEach(url => it(`não envia o token para ${url}`, () => {
    http.get(url).subscribe();

    expect(controlador.expectOne(url).request.headers.has('Authorization')).toBeFalse();
  }));

  it('encerra a sessão e repassa o erro quando o token é recusado', () => {
    let erro: HttpErrorResponse | undefined;
    http.get(`${URL_API}/entregas`).subscribe({ error: e => erro = e });

    controlador.expectOne(`${URL_API}/entregas`).flush({ success: false }, { status: 401, statusText: 'Unauthorized' });

    expect(erro?.status).toBe(401);
    expect(TestBed.inject(AutenticacaoService).obterToken()).toBeNull();
    expect(navegar).toHaveBeenCalledOnceWith(['/login']);
  });

  it('não trata senha errada como sessão expirada', () => {
    let erro: HttpErrorResponse | undefined;
    http.post(URL_AUTENTICACAO, {}).subscribe({ error: e => erro = e });

    controlador.expectOne(URL_AUTENTICACAO).flush({ success: false }, { status: 401, statusText: 'Unauthorized' });

    expect(erro?.status).toBe(401);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('leva para a troca de senha quando a API recusa a senha provisória', () => {
    http.get(`${URL_API}/entregas`).subscribe({ error: () => undefined });

    controlador.expectOne(`${URL_API}/entregas`)
      .flush({ success: false, codigo: 'SENHA_PROVISORIA' }, { status: 403, statusText: 'Forbidden' });

    expect(navegar).toHaveBeenCalledOnceWith(['/alterar-senha']);
  });

  it('mantém a sessão quando falta permissão', () => {
    http.get(`${URL_API}/funcionarios`).subscribe({ error: () => undefined });

    controlador.expectOne(`${URL_API}/funcionarios`).flush({ success: false }, { status: 403, statusText: 'Forbidden' });

    expect(TestBed.inject(AutenticacaoService).obterToken()).toBe(token);
    expect(navegar).not.toHaveBeenCalled();
  });
});
