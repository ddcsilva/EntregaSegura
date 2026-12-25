import { LOGINS, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import { expect, test } from '../apoio/teste';

test('sem login, as telas levam à entrada', async ({ tela }) => {
  for (const caminho of ['/entregas', '/moradores', '/alterar-senha']) {
    await tela.ir(caminho);
    await tela.deveEstarEm('/login');
  }

  await tela.fotografar('01-login');
});

test('senha errada é recusada e o login digitado continua na tela', async ({ tela }) => {
  await tela.entrar(LOGINS.administrador, 'errada');
  await expect(tela.aviso('Usuário ou senha inválidos.')).toBeVisible();
  await tela.fotografar('02-login-recusado');

  await tela.deveEstarEm('/login');
  await expect(tela.campo('E-mail ou usuário')).toHaveValue(LOGINS.administrador);
});

test('sair encerra a sessão', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.morador, SENHA_DE_DEMONSTRACAO);
  await tela.sair();

  await tela.ir('/entregas');
  await tela.deveEstarEm('/login');
});

test('token adulterado volta à entrada sem travar a tela', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await tela.page.evaluate(() => localStorage.setItem('token', localStorage.getItem('token')!.slice(0, -6) + 'AAAAAA'));

  await tela.ir('/transportadoras');
  await tela.deveEstarEm('/login');
});

test('esqueci minha senha exibe confirmação neutra', async ({ tela }) => {
  await tela.ir('/login');
  await tela.page.getByRole('link', { name: 'Esqueci minha senha' }).click();
  await tela.deveEstarEm('/esqueci-senha');

  await tela.preencher({ 'E-mail cadastrado': 'naoexiste@exemplo.com.br' });
  await tela.botao('Enviar instruções').click();
  await expect(tela.page.getByRole('heading', { name: 'Verifique seu e-mail' })).toBeVisible();
  await tela.page.getByRole('link', { name: 'Voltar para o login' }).click();
  await tela.deveEstarEm('/login');
});
