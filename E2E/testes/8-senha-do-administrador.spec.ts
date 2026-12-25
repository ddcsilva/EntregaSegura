import { LOGINS, NOVA_SENHA, SENHA_DE_DEMONSTRACAO } from '../apoio/dados';
import { test } from '../apoio/teste';

test('administrador troca a própria senha', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);

  await tela.itemDoMenu('Alterar senha').click();
  await tela.trocarSenha(SENHA_DE_DEMONSTRACAO, NOVA_SENHA);
  await tela.sair();

  await tela.entrar(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.deveAvisar('Usuário ou senha inválidos.');
  await tela.entrarNoSistema(LOGINS.administrador, NOVA_SENHA);
});
