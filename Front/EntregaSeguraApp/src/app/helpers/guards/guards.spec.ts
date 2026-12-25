import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { PerfilUsuario } from '@app/models/enums/perfil-usuario.enum';
import { MensagensService } from '@app/shared/services/mensagens.service';
import { criarToken } from '../../../testes/token';
import { AutenticacaoGuard } from './autenticacao.guard';
import { PossuiPerfilGuard } from './possui-perfil.guard';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('Guards', () => {
  const mensagens = jasmine.createSpyObj<MensagensService>('MensagensService', ['aviso']);

  /** O token precisa existir antes de o serviço de autenticação ser criado. */
  function preparar(token: string | null): void {
    localStorage.clear();
    if (token) localStorage.setItem('token', token);

    TestBed.configureTestingModule({
    imports: [RouterTestingModule],
    providers: [{ provide: MensagensService, useValue: mensagens }, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});
  }

  const autenticar = (url: string) =>
    String(TestBed.inject(AutenticacaoGuard).canActivateChild({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  const verificarPerfil = (perfis?: PerfilUsuario[]) =>
    String(TestBed.inject(PossuiPerfilGuard).canActivateChild({ data: { perfis } } as unknown as ActivatedRouteSnapshot));

  beforeEach(() => mensagens.aviso.calls.reset());
  afterEach(() => localStorage.clear());

  it('libera quem tem um token válido', () => {
    preparar(criarToken(PerfilUsuario.Morador));
    expect(autenticar('/entregas')).toBe('true');
  });

  it('manda para o login quem não tem token', () => {
    preparar(null);
    expect(autenticar('/entregas')).toBe('/login');
  });

  it('manda para o login quem tem um token expirado', () => {
    preparar(criarToken(PerfilUsuario.Administrador, { expiraEmSegundos: -10 }));
    expect(autenticar('/entregas')).toBe('/login');
  });

  it('manda para o login quando o conteúdo guardado não é um token', () => {
    preparar('isto-nao-e-um-token');
    expect(autenticar('/entregas')).toBe('/login');
  });

  it('com senha provisória, só libera a troca de senha', () => {
    preparar(criarToken(PerfilUsuario.Sindico, { deveTrocarSenha: true }));

    expect(autenticar('/entregas')).toBe('/alterar-senha');
    expect(autenticar('/alterar-senha')).toBe('true');
  });

  it('libera a rota para os perfis permitidos e para rotas sem restrição', () => {
    preparar(criarToken(PerfilUsuario.Sindico));

    expect(verificarPerfil([PerfilUsuario.Administrador, PerfilUsuario.Sindico])).toBe('true');
    expect(verificarPerfil()).toBe('true');
  });

  it('avisa e volta para as entregas quando o perfil não é permitido', () => {
    preparar(criarToken(PerfilUsuario.Morador));

    expect(verificarPerfil([PerfilUsuario.Administrador])).toBe('/entregas');
    expect(mensagens.aviso).toHaveBeenCalledTimes(1);
  });

  it('não avisa sobre permissão quem só precisa fazer login', () => {
    preparar(null);

    expect(verificarPerfil([PerfilUsuario.Administrador])).toBe('/login');
    expect(mensagens.aviso).not.toHaveBeenCalled();
  });
});
