import { BOA_VISTA, LOGINS, NOVA_SENHA, SENHA_DE_DEMONSTRACAO, SENHA_PROVISORIA, TRANSPORTADORA, criarPessoa } from '../apoio/dados';
import type { Tela } from '../apoio/tela';
import { expect, test } from '../apoio/teste';

test('entrega: o porteiro registra e avisa, o morador acompanha até a retirada', async ({ tela: sindico, abrirSessao }) => {
  const moradora = criarPessoa('Rita Rocha', 30);

  await sindico.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO);
  await sindico.ir('/moradores/novo');
  await sindico.preencherPessoa(moradora);
  await sindico.escolher('Condomínio', BOA_VISTA);
  await sindico.escolher('Unidade', 'Unidade 5, Bloco 1, 2º andar');
  await sindico.preencher({ 'Ramal': 125 });
  await sindico.salvar();

  const telaDaMoradora = await abrirSessao();
  await telaDaMoradora.entrar(moradora.email, SENHA_PROVISORIA);
  await telaDaMoradora.deveEstarEm('/alterar-senha');
  await telaDaMoradora.trocarSenha(SENHA_PROVISORIA, NOVA_SENHA);
  await expect(telaDaMoradora.page.getByText('Nenhum registro encontrado.')).toBeVisible();

  const porteiro = await abrirSessao();
  await porteiro.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);

  await test.step('só moradores do próprio condomínio aparecem para o porteiro', async () => {
    await porteiro.ir('/entregas/novo');
    await porteiro.campo('Morador').click();
    await expect(porteiro.page.getByRole('option', { name: moradora.nome })).toBeVisible();
    await expect(porteiro.page.getByRole('option', { name: 'Paulo Lima' })).toHaveCount(0);
    await porteiro.page.keyboard.press('Escape');
  });

  await registrarEntrega(porteiro, moradora.nome, 'Caixa grande');
  await porteiro.pesquisar(moradora.nome);
  await expect(porteiro.linhas(moradora.nome)).toContainText('Recebida');
  await porteiro.fotografar('12-entrega-registrada-pelo-porteiro');

  await porteiro.abrirEdicao('/entregas', moradora.nome);
  await expect(porteiro.campo('Recebida por')).toHaveValue('Carlos Pereira');
  await porteiro.preencher({ 'Descrição': 'Caixa grande e frágil' });
  await porteiro.salvar();

  await porteiro.pesquisar(moradora.nome);
  await porteiro.acao(moradora.nome, 'Notificar morador').click();
  await porteiro.confirmar();
  await porteiro.deveAvisar('Notificação enviada para o morador com sucesso!');
  await expect(porteiro.acao(moradora.nome, 'Excluir')).toHaveCount(0);

  await test.step('a moradora vê só a própria entrega, sem ações', async () => {
    await telaDaMoradora.ir('/entregas');
    await expect(telaDaMoradora.linhas(moradora.nome)).toContainText('Notificada');
    await expect(telaDaMoradora.linhas('Ana Souza')).toHaveCount(0);
    await expect(telaDaMoradora.page.getByLabel(/Excluir|Editar|Confirmar retirada/)).toHaveCount(0);
    await expect(telaDaMoradora.page.getByRole('link', { name: 'Nova Entrega' })).toHaveCount(0);
    await telaDaMoradora.fotografar('13-morador-ve-a-entrega-notificada');
  });

  await porteiro.acao(moradora.nome, 'Confirmar retirada').click();
  await porteiro.confirmar();
  await porteiro.deveAvisar('Retirada da entrega confirmada com sucesso!');

  await porteiro.acao(moradora.nome, 'Ver detalhes').click();
  await expect(porteiro.campo('Data de Retirada')).toHaveValue(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  await expect(porteiro.campo('Descrição')).toHaveValue('Caixa grande e frágil');
  await expect(porteiro.botao('Salvar')).toHaveCount(0);
  await porteiro.fotografar('14-entrega-retirada');

  await telaDaMoradora.ir('/entregas');
  await expect(telaDaMoradora.linhas(moradora.nome)).toContainText('Retirada');
});

test('entrega: o síndico registra e exclui antes de avisar o morador', async ({ tela }) => {
  const morador = criarPessoa('Bruno Barros', 31);

  await tela.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/moradores/novo');
  await tela.preencherPessoa(morador);
  await tela.escolher('Condomínio', BOA_VISTA);
  await tela.escolher('Unidade', 'Unidade 6, Bloco 1, 2º andar');
  await tela.preencher({ 'Ramal': 126 });
  await tela.salvar();

  await registrarEntrega(tela, morador.nome, 'Envelope');

  await tela.excluir('/moradores', morador.nome);
  await tela.deveAvisar('Este morador não pode ser removido');

  await tela.deveExcluir('/entregas', morador.nome);
  await tela.deveExcluir('/moradores', morador.nome);
});

test('entrega: o administrador vê todos os condomínios, mas não registra', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await expect(tela.page.getByRole('link', { name: 'Nova Entrega' })).toHaveCount(0);

  for (const morador of ['Ana Souza', 'Paulo Lima']) {
    await tela.pesquisar(morador);
    await expect(tela.linhas(morador).first()).toBeVisible();
  }

  await tela.ir('/entregas/novo');
  await tela.deveEstarEm('/entregas');
});

async function registrarEntrega(tela: Tela, morador: string, descricao: string): Promise<void> {
  await tela.ir('/entregas/novo');
  await tela.escolher('Transportadora', TRANSPORTADORA);
  await tela.escolher('Morador', new RegExp(`^${morador} `));
  await tela.preencher({ 'Descrição': descricao });
  await tela.salvar();
}
