import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Perfil } from './perfil';
import { Avisos } from '@app/core/avisos/avisos';
import { criarToken } from '@testes/token';
import { autenticacaoGuard, visitanteGuard } from './autenticacao.guard';
import { perfilGuard } from './perfil.guard';

describe('Guards', () => {
  const mensagens = {
    aviso: vi.fn().mockName('Avisos.aviso')
  };

  /** O token precisa existir antes de a sessão ser criada. */
  function preparar(token: string | null): void {
    localStorage.clear();
    if (token) localStorage.setItem('token', token);

    TestBed.configureTestingModule({ providers: [{ provide: Avisos, useValue: mensagens }] });
  }

  const autenticar = (url: string) =>
    String(
      TestBed.runInInjectionContext(() =>
        autenticacaoGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot)
      )
    );

  const verificarPerfil = (perfis?: Perfil[]) =>
    String(
      TestBed.runInInjectionContext(() =>
        perfilGuard({ data: { perfis } } as unknown as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
      )
    );

  beforeEach(() => mensagens.aviso.mockClear());
  afterEach(() => localStorage.clear());

  it('libera quem tem um token válido', () => {
    preparar(criarToken(Perfil.Morador));
    expect(autenticar('/entregas')).toBe('true');
  });

  it('manda para o login quem não tem token', () => {
    preparar(null);
    expect(autenticar('/entregas')).toBe('/login?voltarPara=%2Fentregas');
  });

  it('manda para o login quem tem um token expirado', () => {
    preparar(criarToken(Perfil.Administrador, { expiraEmSegundos: -10 }));
    expect(autenticar('/entregas')).toBe('/login?voltarPara=%2Fentregas');
  });

  it('manda para o login quando o conteúdo guardado não é um token', () => {
    preparar('isto-nao-e-um-token');
    expect(autenticar('/entregas')).toBe('/login?voltarPara=%2Fentregas');
  });

  it('não guarda a página inicial como destino', () => {
    preparar(null);
    expect(autenticar('/')).toBe('/login');
  });

  it('a tela de login é só para quem ainda não entrou', () => {
    const visitar = () =>
      String(
        TestBed.runInInjectionContext(() => visitanteGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot))
      );

    preparar(null);
    expect(visitar()).toBe('true');

    TestBed.resetTestingModule();
    preparar(criarToken(Perfil.Morador));
    expect(visitar()).toBe('/');
  });

  it('com senha provisória, só libera a troca de senha', () => {
    preparar(criarToken(Perfil.Sindico, { deveTrocarSenha: true }));

    expect(autenticar('/entregas')).toBe('/alterar-senha');
    expect(autenticar('/alterar-senha')).toBe('true');
  });

  it('libera a rota para os perfis permitidos e para rotas sem restrição', () => {
    preparar(criarToken(Perfil.Sindico));

    expect(verificarPerfil([Perfil.Administrador, Perfil.Sindico])).toBe('true');
    expect(verificarPerfil()).toBe('true');
  });

  it('avisa e volta para as entregas quando o perfil não é permitido', () => {
    preparar(criarToken(Perfil.Morador));

    expect(verificarPerfil([Perfil.Administrador])).toBe('/entregas');
    expect(mensagens.aviso).toHaveBeenCalledTimes(1);
  });

  it('não avisa sobre permissão quem só precisa fazer login, o que cabe ao outro guard', () => {
    preparar(null);

    expect(verificarPerfil([Perfil.Administrador])).toBe('true');
    expect(mensagens.aviso).not.toHaveBeenCalled();
  });
});
