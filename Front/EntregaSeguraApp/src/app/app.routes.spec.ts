import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy } from '@angular/router';
import { Perfil } from '@app/core/sessao/perfil';
import { TituloDaAba } from '@app/core/titulo-da-aba';
import { abrirTela } from '@testes/abrir-tela';
import { routes } from './app.routes';

describe('Rotas', () => {
  for (const endereco of ['/nao-existe', '/moradores/abc', '/moradores/0', '/moradores/3/extra']) {
    it(`${endereco} mostra a página não encontrada e não consulta a área`, async () => {
      const tela = await abrirTela(endereco, routes);

      expect(tela.texto).toContain('Página não encontrada');
      expect(tela.endereco).toBe(endereco);
      expect(tela.api.match(({ url }) => url.includes('/moradores'))).toEqual([]);
    });
  }

  it('quem já entrou não vê a tela de login', async () => {
    expect((await abrirTela('/login', routes)).endereco).toBe('/entregas');
  });

  it('quem não entrou vai para o login, que lembra a página pedida', async () => {
    const tela = await abrirTela('/moradores/3', routes, null);

    expect(tela.endereco).toBe('/login?voltarPara=%2Fmoradores%2F3');
    expect(tela.texto).toContain('Acesse sua conta');
  });

  it('o perfil restrito de uma rota vale mais que o da área', async () => {
    const tela = await abrirTela('/condominios/novo', routes, Perfil.Sindico);
    expect(tela.endereco).toBe('/entregas');
  });

  it('o título da aba traz o nome da página', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: TitleStrategy, useClass: TituloDaAba }] });
    await abrirTela('/moradores/3', routes);

    expect(TestBed.inject(Title).getTitle()).toBe('Edição de morador | EntregaSegura');
  });

  it('o menu mostra o perfil com acento', async () => {
    const tela = await abrirTela('/entregas', routes, Perfil.Sindico);
    expect(tela.texto).toContain('Síndico');
  });
});
