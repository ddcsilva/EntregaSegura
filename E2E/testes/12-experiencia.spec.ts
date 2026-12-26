import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import { expect, test } from '../apoio/teste';

test('a gestão recupera os condomínios sem perder os totais', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.page.route('**/api/condominios', rota => rota.abort(), { times: 1 });
  await tela.ir('/inicio');
  await expect(tela.page.getByText(/Não foi possível carregar os condomínios/)).toBeVisible();
  await expect(tela.page.getByRole('link', { name: /pendente/ }).first()).toBeVisible();
  await tela.botao('Tentar novamente').click();
  await tela.botao('% das pendentes').click();
  await expect(tela.page.locator('.local').first()).toContainText('Ver mapa');
  await expect(tela.page.getByRole('slider')).toBeVisible();
});

test('a portaria encontra a retirada no celular e mostra todos os erros de cadastro', async ({ tela }) => {
  await tela.page.setViewportSize({ width: 390, height: 844 });
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await expect(tela.botao('Confirmar retirada').first()).toBeInViewport();
  await tela.page.getByRole('searchbox').fill('Ana Souza');
  await expect(tela.page.locator('.corpo').first()).toContainText('Ana Souza');
  await tela.ir('/entregas/novo');
  await tela.botao('Registrar entrega').click();
  await expect(tela.page.locator('mat-error')).toHaveCount(3);
  await expect(tela.campo('Morador')).toBeFocused();
  await expect(tela.page.getByRole('listbox')).toHaveCount(0);
});

test('a ficha preserva andar, porta e foco ao voltar do detalhe', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/condominios/1/mapa');
  await tela.page.getByRole('searchbox', { name: 'Unidade', exact: true }).fill('1');
  await tela.page.getByLabel('Andar', { exact: true }).selectOption('1');
  await expect(tela.page.locator('.porta')).toHaveCount(1);
  await tela.page.locator('.porta').press('Enter');
  const link = tela.page.locator('aside a[href^="/entregas/"]').first();
  await expect(link).toBeVisible();
  const origem = tela.page.url();
  await link.click();
  await tela.page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await expect(tela.page).toHaveURL(origem);
  await expect(tela.page.getByLabel('Andar', { exact: true })).toHaveValue('1');
  await expect(link).toBeFocused();
});

test('o morador vê um único código e abre a autorização em um toque', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.morador, SENHA_DE_DEMONSTRACAO);
  const codigos = tela.page.locator('.codigo');
  await expect(codigos).toHaveCount(0);
  await tela.botao('Mostrar código').first().click();
  await tela.botao('Mostrar código').first().click();
  await expect(codigos).toHaveCount(1);
  await tela.page.getByRole('link', { name: 'Autorizar retirada' }).first().click();
  await expect(tela.page.getByRole('checkbox', { name: 'Pessoa sem conta no sistema' })).toBeFocused();
  await tela.page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await tela.deveEstarEm('/inicio');
  await expect(codigos).toHaveCount(0);
});

test('galeria, lista e mapa acompanham a unidade selecionada no cadastro', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/condominios');
  await tela.pesquisar('Boa Vista');
  await expect(tela.page.locator('.galeria')).toContainText('56 unidades');
  await tela.botao('Lista').click();
  await expect(tela.page.getByRole('row').filter({ hasText: 'Boa Vista' })).toBeVisible();
  await tela.botao('Galeria').click();
  await tela.page.getByRole('link', { name: /Ver mapa/ }).click();
  await tela.deveEstarEm('/condominios/1/mapa');
  await tela.ir('/moradores/novo?condominio=1');
  await tela.botao('Bloco 2').click();
  await tela.page.getByRole('button', { name: /^Unidade 3, 4º andar/ }).click();
  await expect(tela.campo('Unidade')).toHaveValue('Unidade 3, Bloco 2, 4º andar');
  await tela.botao('Bloco 1').click();
  await expect(tela.campo('Unidade')).toHaveValue('');
  await tela.page.getByRole('button', { name: /^Unidade 5, 2º andar/ }).click();
  await expect(tela.campo('Unidade')).toHaveValue('Unidade 5, Bloco 1, 2º andar');
  await tela.botao('Limpar').click();
  await expect(tela.campo('Unidade')).toHaveValue('');
});

test('trocar a embalagem preserva o detalhe digitado e trocar o morador devolve o foco', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/entregas/novo');
  await tela.escolher('Morador', /Ana Souza/);
  await tela.botao('Caixa').click();
  await expect(tela.campo('Descrição')).toHaveValue('Caixa');
  await tela.preencher({ 'Descrição': 'Caixa azul' });
  await tela.botao('Sacola').click();
  await expect(tela.campo('Descrição')).toHaveValue('Sacola azul');
  await tela.botao('Trocar').click();
  await expect(tela.campo('Morador')).toBeFocused();
});

test('a ficha de morador preserva a pesquisa e abre o mapa na porta certa', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/moradores');
  await tela.pesquisar('Ana Souza');
  const nome = tela.linhas('Ana Souza').getByRole('button', { name: /Ana Souza/ });
  await nome.click();
  const ficha = tela.page.getByRole('dialog');
  await expect(ficha).toContainText('Unidade 1, Bloco 1, 1º andar');
  await tela.page.keyboard.press('Escape');
  await expect(nome).toBeFocused();
  await expect(tela.page.getByRole('searchbox', { name: 'Pesquisar' })).toHaveValue('Ana Souza');
  await nome.click();
  await ficha.getByRole('link', { name: 'Ver unidade no mapa' }).click();
  await expect(tela.page.locator('aside#ficha')).toContainText('Ana Souza');
});
