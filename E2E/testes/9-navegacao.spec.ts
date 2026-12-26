import { fileURLToPath } from 'node:url';
import { LOGINS, SENHA_DE_DEMONSTRACAO, TRANSPORTADORA } from '../apoio/dados';
import { expect, test } from '../apoio/teste';

test.beforeEach(({ tela }) => tela.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO));

test('sessão expirada: avisa, pede o login e volta à página em que a pessoa estava', async ({ tela }) => {
  // Mesmo conteúdo com outra assinatura: a API recusa, como faz com um token vencido
  await tela.page.evaluate(() => localStorage.setItem('token', localStorage.getItem('token')!.replace(/[^.]+$/, 'invalida')));
  await tela.ir('/moradores?pesquisa=rita');

  await tela.deveEstarEm('/login');
  await tela.deveAvisar('Sua sessão terminou. Entre novamente para continuar.');

  await tela.preencher({ 'E-mail ou usuário': LOGINS.sindico, 'Senha': SENHA_DE_DEMONSTRACAO });
  await tela.botao('Entrar').click();
  await expect(tela.page).toHaveURL('/moradores?pesquisa=rita');
});

test('sair em uma aba encerra a outra', async ({ tela }) => {
  const outraAba = await tela.page.context().newPage();
  await outraAba.goto('/moradores');
  await expect(outraAba.getByRole('heading', { name: 'Moradores' })).toBeVisible();

  await tela.sair();
  await expect(outraAba).toHaveURL('/login');
});

test('alterações não salvas: pergunta antes de sair, também com o "voltar" do navegador', async ({ tela }) => {
  const dialogo = tela.page.getByRole('dialog');
  await tela.itemDoMenu('Transportadoras').click();
  await tela.page.getByRole('link', { name: 'Nova transportadora' }).click();
  await tela.preencher({ 'Nome': 'Rascunho' });

  await tela.page.goBack();
  await expect(dialogo).toContainText('Sair sem salvar?');
  await expect(dialogo.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await tela.fotografar('16-alteracoes-nao-salvas');

  await tela.page.keyboard.press('Enter');
  await expect(dialogo).toHaveCount(0);
  await tela.deveEstarEm('/transportadoras/novo');
  await expect(tela.campo('Nome')).toHaveValue('Rascunho');

  await tela.page.goBack();
  await tela.confirmar('Sair sem salvar');
  await tela.deveEstarEm('/transportadoras');
});

test('endereço que não existe mostra a página não encontrada', async ({ tela }) => {
  for (const endereco of ['/nao-existe', '/moradores/abc']) {
    await tela.ir(endereco);
    await expect(tela.page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    await expect(tela.page).toHaveTitle('Página não encontrada | EntregaSegura');
  }

  await tela.fotografar('17-pagina-nao-encontrada');
  await tela.page.getByRole('link', { name: 'Ir para o início' }).click();
  await tela.deveEstarEm('/inicio');
});

test('quem já entrou não vê a tela de login', async ({ tela }) => {
  await tela.ir('/login');
  await tela.deveEstarEm('/inicio');
});

test('falha ao carregar: a lista diz que falhou e permite tentar de novo', async ({ tela }) => {
  await tela.page.route('**/api/transportadoras', rota => rota.abort());
  await tela.ir('/transportadoras');

  await expect(tela.page.getByText('Não foi possível carregar a lista.')).toBeVisible();
  await expect(tela.page.getByText('Nenhum registro encontrado.')).toHaveCount(0);
  await tela.fotografar('18-falha-ao-carregar');

  await tela.page.unroute('**/api/transportadoras');
  await tela.botao('Tentar novamente').click();
  await expect(tela.linhas(TRANSPORTADORA)).toBeVisible();
});

test('voltar da edição preserva bloco, filtro e ficha da unidade', async ({ tela }) => {
  await tela.ir('/unidades?condominio=1');
  await tela.page.locator('.bloco').last().click();
  await tela.page.getByRole('searchbox',{name:'Unidade',exact:true}).fill('1-1');
  await tela.page.locator('.porta').first().click();
  const editar=tela.page.getByRole('link',{name:'Editar unidade'});
  await expect(editar).toBeVisible();
  const endereco=tela.page.url();
  await editar.click();
  await expect(tela.page.getByText('Edição: ')).toBeVisible();
  await tela.page.getByRole('link',{name:'Voltar'}).click();
  await expect(tela.page).toHaveURL(endereco);
  await expect(editar).toBeVisible();
});

test('digitar o CEP e apertar "Buscar CEP" faz uma busca só', async ({ abrirSessao }) => {
  const admin = await abrirSessao();
  await admin.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await admin.ir('/condominios/novo');

  const buscas: string[] = [];
  admin.page.on('request', pedido => {
    if (pedido.url().includes('viacep.com.br')) buscas.push(pedido.url());
  });

  await admin.campo('CEP').fill('01001000');
  await admin.botao('Buscar CEP').click();
  await expect(admin.campo('Logradouro')).toHaveValue('Praça da Sé');
  expect(buscas).toHaveLength(1);
});

test('menus e "Ir para" funcionam só com o teclado e devolvem o foco', async ({ tela }) => {
  const teclado = tela.page.keyboard;

  await tela.conta.focus();
  await teclado.press('Enter');
  await expect(tela.page.getByRole('menuitem', { name: 'Meu perfil' })).toBeFocused();
  await teclado.press('Escape');
  await expect(tela.conta).toBeFocused();

  await tela.ir('/transportadoras');
  const maisAcoes = tela.linhas(TRANSPORTADORA).getByLabel('Mais ações');
  await maisAcoes.focus();
  await teclado.press('Enter');
  await expect(tela.page.getByRole('menuitem', { name: 'Editar' })).toBeFocused();
  await teclado.press('ArrowDown');
  await expect(tela.page.getByRole('menuitem', { name: 'Excluir' })).toBeFocused();
  await teclado.press('Escape');
  await expect(maisAcoes).toBeFocused();

  await teclado.press('Control+K');
  await expect(tela.page.getByRole('combobox')).toBeFocused();
  await teclado.type('morad');
  await expect(tela.page.getByRole('option', { name: 'Moradores' })).toHaveAttribute('aria-selected', 'true');
  await teclado.press('Enter');
  await tela.deveEstarEm('/moradores');
});

test('a foto de uma pessoa não aparece para a próxima que entrar', async ({ tela }) => {
  await tela.ir('/perfil');
  await tela.page.locator('input[type=file]').setInputFiles(fileURLToPath(new URL('../apoio/foto.png', import.meta.url)));
  await tela.deveAvisar('Foto atualizada com sucesso!');
  await expect(tela.conta.locator('img')).toHaveCount(1);

  // Sem recarregar a página, como quem passa o computador da portaria para outra pessoa
  await tela.escolherNaConta('Sair');
  await tela.preencher({ 'E-mail ou usuário': 'sindico2@exemplo.com.br', 'Senha': SENHA_DE_DEMONSTRACAO });
  await tela.botao('Entrar').click();
  await tela.deveEstarEm('/inicio');
  await expect(tela.conta).toBeVisible();
  await expect(tela.conta.locator('img')).toHaveCount(0);
});
