import { JARDIM_DAS_FLORES, LOGINS, NOVA_SENHA, SENHA_DE_DEMONSTRACAO, SENHA_PROVISORIA, criarPessoa, type Pessoa } from '../apoio/dados';
import type { Tela } from '../apoio/tela';
import { expect, test } from '../apoio/teste';

test('síndico, funcionário e morador trocam a senha provisória no primeiro acesso', async ({ tela: admin, abrirSessao }) => {
  const sindica = criarPessoa('Sílvia Síndica', 1);
  const porteiro = criarPessoa('Pedro Porteiro', 2);
  const moradora = criarPessoa('Mônica Moradora', 3);

  await admin.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);

  for (const [pessoa, cargo] of [[sindica, 'Síndico'], [porteiro, 'Porteiro']] as const) {
    await admin.ir('/funcionarios/novo');
    await admin.preencherPessoa(pessoa);
    await admin.escolher('Condomínio', JARDIM_DAS_FLORES);
    await admin.escolher('Cargo', cargo);
    await admin.preencher({ 'Data de admissão': '05/08/2026' });
    await admin.salvar();
  }

  const telaDaSindica = await abrirSessao();
  await primeiroAcesso(telaDaSindica, sindica, '07-primeiro-acesso-exige-nova-senha');
  await primeiroAcesso(await abrirSessao(), porteiro);

  await telaDaSindica.ir('/moradores/novo');
  await telaDaSindica.preencherPessoa(moradora);
  await telaDaSindica.escolher('Condomínio', JARDIM_DAS_FLORES);
  await telaDaSindica.escolher('Unidade', 'Unidade 2, Bloco 1, 1º andar');
  await telaDaSindica.preencher({ 'Ramal': 102 });
  await telaDaSindica.salvar();

  const telaDaMoradora = await abrirSessao();
  await primeiroAcesso(telaDaMoradora, moradora);

  await test.step('a senha provisória deixa de valer', async () => {
    await telaDaMoradora.sair();
    await telaDaMoradora.entrar(moradora.email, SENHA_PROVISORIA);
    await telaDaMoradora.deveAvisar('Usuário ou senha inválidos.');
    await telaDaMoradora.entrarNoSistema(moradora.email, NOVA_SENHA);
  });

  await test.step('reenviar o acesso volta à senha provisória e encerra a sessão aberta', async () => {
    await telaDaSindica.abrirEdicao('/moradores', moradora.nome);
    await telaDaSindica.botao('Reenviar acesso').click();
    await telaDaSindica.confirmar('Reenviar acesso');
    await telaDaSindica.deveAvisar('Os dados de acesso foram enviados por e-mail.');

    await telaDaMoradora.ir('/entregas');
    await telaDaMoradora.deveEstarEm('/login');
    await primeiroAcesso(telaDaMoradora, moradora);
  });
});

async function primeiroAcesso(tela: Tela, pessoa: Pessoa, print?: string): Promise<void> {
  await test.step(`primeiro acesso de ${pessoa.nome}`, async () => {
    await tela.entrar(pessoa.email, SENHA_PROVISORIA);
    await tela.deveEstarEm('/alterar-senha');
    await expect(tela.page.getByText('Sua senha é provisória.')).toBeVisible();

    await tela.ir('/entregas');
    await tela.deveEstarEm('/alterar-senha');
    expect(await tela.chamarApi('GET', '/api/entregas')).toBe(403);

    await tela.preencher({ 'Senha atual': SENHA_PROVISORIA, 'Nova senha': 'fraca', 'Confirme a nova senha': 'outra' });
    await expect(tela.page.getByText('Use 8 caracteres ou mais')).toBeVisible();
    await expect(tela.page.getByText('As senhas não conferem.')).toBeVisible();
    if (print) await tela.fotografar(print);

    await tela.trocarSenha(SENHA_PROVISORIA, NOVA_SENHA);
  });
}
