import { Component } from '@angular/core';
import { criarToken } from '@testes/token';
import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import { Perfil } from '@app/core/sessao/perfil';
import { Login, paginaInterna } from './login';

@Component({ selector: 'app-destino', template: 'Destino' })
class Destino {}

describe('Login', () => {
  async function entrar(endereco: string): Promise<TelaDeTeste> {
    const tela = await abrirTela(
      endereco,
      [
        { path: 'login', component: Login },
        { path: '**', component: Destino }
      ],
      null
    );
    await tela.preencher({ 'E-mail ou usuário': 'ana', Senha: 'Senha@123' });
    await tela.clicar('Entrar');
    return tela;
  }

  it('depois de entrar, abre a página que a pessoa tinha pedido', async () => {
    const tela = await entrar('/login?voltarPara=%2Fmoradores%2F3');
    await tela.responder('usuario/autenticacao', { token: criarToken(Perfil.Administrador) }, 200, 'POST');

    expect(tela.endereco).toBe('/moradores/3');
  });

  it('com a senha errada, mantém o login e limpa só a senha', async () => {
    const tela = await entrar('/login');
    await tela.responder('usuario/autenticacao', { errors: ['Usuário ou senha incorretos.'] }, 401, 'POST');

    expect(tela.sobreposicao.textContent).toContain('Usuário ou senha incorretos.');
    expect(tela.campo('E-mail ou usuário').value).toBe('ana');
    expect(tela.campo('Senha').value).toBe('');
    expect(tela.texto).not.toContain('Por favor, insira sua senha.');
  });

  it('nunca leva para outro site', () => {
    expect(paginaInterna('/entregas?pagina=2')).toBe('/entregas?pagina=2');

    for (const endereco of [undefined, '', '//site.com', '/\\site.com', 'https://site.com', 'javascript:alert(1)']) {
      expect(paginaInterna(endereco), endereco).toBe('/');
    }
  });
});
