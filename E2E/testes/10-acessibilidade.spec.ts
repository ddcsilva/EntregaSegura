import AxeBuilder from '@axe-core/playwright';
import { LOGINS, SENHA_DE_DEMONSTRACAO, TRANSPORTADORA } from '../apoio/dados';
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
    await tela.page.locator('app-moldura-de-formulario button[type=submit]').click();
    await conferir(tela, `/${area}/novo com erros`);
  }

  await tela.ir('/alterar-senha');
  await conferir(tela, '/alterar-senha');
  await tela.ir('/nao-existe');
  await conferir(tela, 'página não encontrada');

});

test('acessibilidade dos menus, das perguntas e do modo escuro', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/transportadoras');
  await tela.abrirMaisAcoes(TRANSPORTADORA);
  await conferir(tela, 'mais ações');
  await tela.page.getByRole('menuitem', { name: 'Excluir' }).click();
  await conferir(tela, 'pergunta');

  await tela.page.keyboard.press('Escape');
  await tela.page.keyboard.press('Control+K');
  await conferir(tela, 'ir para');
  await tela.page.keyboard.press('Escape');
  await tela.conta.click();
  await conferir(tela, 'menu da conta');
  await tela.page.getByRole('menuitem', { name: 'Ativar modo escuro' }).click();

  for (const caminho of ['/inicio', '/entregas', '/unidades', '/condominios/novo', '/perfil', '/alterar-senha', '/nao-existe']) {
    await tela.ir(caminho);
    await conferir(tela, `${caminho} no modo escuro`);
  }
});

test('acessibilidade das entregas na portaria e no tíquete do morador, clara e escura', async ({ tela, abrirSessao }) => {
  const moradora = await abrirSessao();
  await moradora.page.setViewportSize({ width: 390, height: 844 });

  for (const [pessoa, login] of [[tela, LOGINS.funcionario], [moradora, LOGINS.morador]] as const) {
    await pessoa.entrarNoSistema(login, SENHA_DE_DEMONSTRACAO);

    for (const tema of ['claro', 'escuro']) {
      await pessoa.page.evaluate(valor => localStorage.setItem('es-tema', valor), tema);
      await pessoa.ir('/inicio');
      await conferir(pessoa, `início de ${login}, ${tema}`);
      await pessoa.ir('/entregas/1');
      await expect(pessoa.page.getByText('Linha do tempo')).toBeVisible();
      await conferir(pessoa, `detalhe para ${login}, ${tema}`);
    }
  }

  await tela.ir('/entregas');
  await tela.botao('Confirmar retirada').first().click();
  await conferir(tela, 'confirmar retirada');
});

test('acessibilidade e largura em um celular', async ({ tela }) => {
  await tela.page.setViewportSize({ width: 400, height: 800 });
  await tela.ir('/login');
  await tela.fotografar('19-celular-login');
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/entregas');
  await conferir(tela, 'lista celular');
  await tela.fotografar('20-celular-lista');

  await test.step('o cartão inteiro abre a entrega, e o menu dele não', async () => {
    const cartao = tela.page.getByRole('listitem').filter({ hasText: 'Paulo Lima' }).first();
    await cartao.getByLabel('Mais ações').click();
    await expect(tela.page.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
    await tela.page.keyboard.press('Escape');
    await expect(tela.page.getByRole('menu')).toHaveCount(0);
    await tela.deveEstarEm('/entregas');

    // O link cobre o cartão e recebe o toque no lugar do texto
    await cartao.getByText('Paulo Lima').click({ force: true });
    await expect(tela.page.getByText('Linha do tempo')).toBeVisible();
    await conferir(tela, 'detalhe celular');
  });

  await tela.botao('Abrir ou fechar o menu').click();
  await expect(tela.itemDoMenu('Moradores')).toBeVisible();
  await conferir(tela, 'menu aberto');
  await tela.fotografar('21-celular-menu');

  await tela.itemDoMenu('Moradores').click();
  await tela.deveEstarEm('/moradores');
  await expect(tela.itemDoMenu('Moradores')).toBeHidden();

  await tela.ir('/condominios/1/mapa');
  await tela.page.locator('.porta').first().click();
  await expect(tela.page.locator('aside#ficha')).toBeInViewport();
  await expect(tela.page.getByText('Histórico de retiradas')).toBeVisible();
  await conferir(tela,'ficha no celular');
  await tela.botao('Voltar ao mapa').click();
  await expect(tela.page.locator('.porta').first()).toBeInViewport();
  await tela.ir('/condominios/novo');
  await conferir(tela, 'formulário');
  await tela.fotografar('22-celular-formulario');

  const sobra = await tela.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(sobra, 'a página não rola para o lado').toBe(0);
});

test('mapa, ficha, lista, convite e conferência nos dois temas',async({tela})=>{
 await tela.entrarNoSistema(LOGINS.administrador,SENHA_DE_DEMONSTRACAO);
 for(const tema of ['claro','escuro']){
  await tela.page.evaluate(valor=>localStorage.setItem('es-tema',valor),tema);
  await tela.ir('/condominios/1/mapa');
  const portas=tela.page.locator('.porta');
  await portas.first().focus();
  await tela.page.keyboard.press('ArrowRight');
  await expect(portas.nth(1)).toBeFocused();
  await tela.page.keyboard.press('Enter');
  await expect(tela.page.getByText('Histórico de retiradas')).toBeVisible();
  await conferir(tela,'ficha e mapa '+tema);
  await tela.botao('Lista').click();
  await conferir(tela,'lista '+tema);
  await tela.ir('/entregas');
  await tela.botao('Confirmar retirada').first().click();
  await conferir(tela,'retirada '+tema);
  await tela.page.keyboard.press('Escape');
  await tela.page.route('**/api/convite',r=>r.fulfill({json:{codigo:'012345',portaria:'Portaria de teste',logradouro:'Rua Um',numero:1,cidade:'São Paulo',expiraEm:new Date(Date.now()+600000).toISOString()}}));
  await tela.ir('/convite#teste');
  await expect(tela.page.getByText('Retirada autorizada')).toBeVisible();
  await conferir(tela,'convite '+tema);
 }
});
