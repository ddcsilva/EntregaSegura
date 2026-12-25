import AxeBuilder from '@axe-core/playwright';
import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import type { Tela } from '../apoio/tela';
import { expect, test } from '../apoio/teste';

/** Confere o que dá para verificar sozinho nas regras WCAG A e AA: contraste, rótulos, papéis e estrutura. */
async function conferir(tela: Tela, onde: string): Promise<void> {
  // No meio de uma animação de entrada, o texto ainda está transparente e o contraste sairia errado
  await tela.page.evaluate(() => Promise.allSettled(document.getAnimations().map(animacao => animacao.finished)));

  const { violations } = await new AxeBuilder({ page: tela.page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const problemas = violations.map(({ id, help, nodes }) => `${id}: ${help}\n${nodes.map(no => `    ${no.html}`).join('\n')}`);
  expect.soft(problemas, onde).toEqual([]);
}

test('acessibilidade das telas', async ({ tela }) => {
  await tela.ir('/login');
  await conferir(tela, 'login');
  await tela.botao('Entrar').click();
  await conferir(tela, 'login com erros');

  await tela.ir('/esqueci-senha');
  await conferir(tela, '/esqueci-senha');

  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await conferir(tela, '/inicio');

  await tela.ir('/entregas');
  await conferir(tela, '/entregas');

  await tela.ir('/perfil');
  await conferir(tela, '/perfil');

  for (const area of ['condominios', 'unidades', 'moradores', 'funcionarios', 'transportadoras']) {
    await tela.ir(`/${area}`);
    await conferir(tela, `/${area}`);

    await tela.ir(`/${area}/novo`);
    await tela.botao('Salvar').click();
    await conferir(tela, `/${area}/novo com erros`);
  }

  await tela.ir('/alterar-senha');
  await conferir(tela, '/alterar-senha');
  await tela.ir('/nao-existe');
  await conferir(tela, 'página não encontrada');

  await tela.ir('/transportadoras');
  await tela.page.getByLabel('Excluir', { exact: true }).first().click();
  await conferir(tela, 'pergunta');

  await tela.page.keyboard.press('Escape');
  await tela.botao('Ativar modo escuro').click();
  await tela.ir('/inicio');
  await conferir(tela, '/inicio modo escuro');
  await tela.ir('/entregas');
  await conferir(tela, '/entregas modo escuro');
});

test('acessibilidade e largura em um celular', async ({ tela }) => {
  await tela.page.setViewportSize({ width: 400, height: 800 });
  await tela.ir('/login');
  await tela.fotografar('19-celular-login');
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/entregas');
  await conferir(tela, 'lista celular');
  await tela.fotografar('20-celular-lista');

  await tela.botao('Abrir ou fechar o menu').click();
  await expect(tela.itemDoMenu('Moradores')).toBeVisible();
  await conferir(tela, 'menu aberto');
  await tela.fotografar('21-celular-menu');

  await tela.itemDoMenu('Moradores').click();
  await tela.deveEstarEm('/moradores');
  await expect(tela.itemDoMenu('Moradores')).toBeHidden();

  await tela.ir('/condominios/novo');
  await conferir(tela, 'formulário');
  await tela.fotografar('22-celular-formulario');

  const sobra = await tela.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sobra, 'a página não rola para o lado').toBe(0);
});
