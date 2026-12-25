import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/core';
import { Router } from '@angular/router';
import { Avisos } from '@app/core/avisos/avisos';
import { criarToken } from '@testes/token';
import { Perfil } from './perfil';
import { Sessao } from './sessao';

describe('Sessao em várias abas', () => {
  const navegar = vi.fn();
  const recarregar = vi.fn();
  let avisarMudanca: () => void;
  let sessao: Sessao;

  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.setItem('token', criarToken(Perfil.Sindico));

    const janela = {
      location: { reload: recarregar },
      addEventListener: (_: string, ouvinte: (evento: object) => void) =>
        (avisarMudanca = () => ouvinte({ key: 'token' }))
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: Avisos, useValue: {} },
        { provide: DOCUMENT, useValue: { defaultView: janela } },
        { provide: Router, useValue: { navigateByUrl: navegar } }
      ]
    });
    sessao = TestBed.inject(Sessao);
  });

  afterEach(() => localStorage.clear());

  it('sair em outra aba também encerra esta', () => {
    localStorage.removeItem('token');
    avisarMudanca();

    expect(sessao.usuario()).toBeNull();
    expect(navegar).toHaveBeenCalledWith('/login');
  });

  it('se outra pessoa entrar, a página é recarregada', () => {
    localStorage.setItem('token', criarToken(Perfil.Morador, { email: 'outra@exemplo.com.br' }));
    avisarMudanca();

    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  it('se a mesma pessoa renovar a sessão, nada muda na tela', () => {
    localStorage.setItem('token', criarToken(Perfil.Sindico, { expiraEmSegundos: 7200 }));
    avisarMudanca();

    expect(sessao.estaAutenticado()).toBe(true);
    expect(recarregar).not.toHaveBeenCalled();
    expect(navegar).not.toHaveBeenCalled();
  });
});
