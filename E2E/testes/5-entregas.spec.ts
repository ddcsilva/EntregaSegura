import { BOA_VISTA, LOGINS, NOVA_SENHA, SENHA_DE_DEMONSTRACAO, SENHA_PROVISORIA, TRANSPORTADORA, criarPessoa } from '../apoio/dados';
import type { Tela } from '../apoio/tela';
import { expect, test } from '../apoio/teste';

test('entrega: fluxo manual, aviso com PIN, detalhes com timeline e conferência na retirada', async ({
  tela: sindico,
  abrirSessao
}) => {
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
  await expect(telaDaMoradora.page.getByText('Nenhuma encomenda pendente')).toBeVisible();

  const porteiro = await abrirSessao();
  await porteiro.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);

  await test.step('só moradores do próprio condomínio aparecem para o porteiro', async () => {
    await porteiro.ir('/entregas/novo');
    await porteiro.campo('Morador').click();
    await expect(porteiro.page.getByRole('option', { name: new RegExp(moradora.nome) })).toBeVisible();
    await expect(porteiro.page.getByRole('option', { name: /Paulo Lima/ })).toHaveCount(0);
    await porteiro.page.keyboard.press('Escape');
  });

  await registrarEntrega(porteiro, moradora.nome, 'Caixa grande', false);
  await porteiro.pesquisar(moradora.nome);
  await expect(porteiro.linhas(moradora.nome)).toContainText('Recebida');
  await porteiro.fotografar('12-entrega-registrada-pelo-porteiro');

  await porteiro.abrirEdicao('/entregas', moradora.nome);
  await expect(porteiro.page.getByRole('main').getByText('Carlos Pereira')).toBeVisible();
  await porteiro.preencher({ 'Descrição': 'Caixa grande e frágil' });
  await porteiro.salvar();

  await porteiro.pesquisar(moradora.nome);
  await porteiro.acao(moradora.nome, 'Notificar morador').click();
  await porteiro.confirmar('Enviar aviso');
  await porteiro.deveAvisar('Notificação enviada para o morador com sucesso!');
  const menu = await porteiro.abrirMaisAcoes(moradora.nome);
  await expect(menu.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Excluir' })).toHaveCount(0);
  await porteiro.page.keyboard.press('Escape');

  let pin = '';
  await test.step('a moradora vê a encomenda com PIN no painel e detalhes com timeline', async () => {
    await telaDaMoradora.ir('/inicio');
    await expect(telaDaMoradora.page.getByText('Caixa grande e frágil')).toBeVisible();
    await expect(telaDaMoradora.page.locator('app-tiquete-de-retirada .codigo')).toHaveCount(0);
    await telaDaMoradora.botao('Mostrar código').click();
    const codigoTexto = await telaDaMoradora.page.locator('app-tiquete-de-retirada .codigo').innerText();
    pin = codigoTexto.trim();
    expect(pin).toMatch(/^\d{6}$/);

    await telaDaMoradora.ir('/entregas');
    await expect(telaDaMoradora.linhas('Caixa grande e frágil')).toContainText(BOA_VISTA);
    await expect(telaDaMoradora.linhas('Ana Souza')).toHaveCount(0);
    await expect(telaDaMoradora.page.getByLabel('Mais ações')).toHaveCount(0);
    await expect(telaDaMoradora.page.getByRole('main').getByRole('button', { name: /Notificar|Confirmar|Excluir|Editar/ })).toHaveCount(0);
    await expect(telaDaMoradora.page.getByRole('link', { name: 'Nova entrega' })).toHaveCount(0);
    await telaDaMoradora.fotografar('13-morador-ve-a-entrega-notificada');

    await telaDaMoradora.acao('Caixa grande e frágil', 'Ver detalhes').click();
    await expect(telaDaMoradora.page.getByText('Linha do tempo')).toBeVisible();
    await expect(telaDaMoradora.page.getByText(pin)).toHaveCount(0);
    await telaDaMoradora.botao('Mostrar código').click();
    await expect(telaDaMoradora.page.getByText(pin)).toBeVisible();
  });

  await test.step('retirada recusa PIN inválido e aceita PIN válido com nome de quem retirou', async () => {
    await porteiro.acao(moradora.nome, 'Confirmar retirada').click();
    await porteiro.preencher({ 'Código de retirada': '000000' });
    await porteiro.confirmar('Confirmar retirada');
    await porteiro.deveAvisar('O código de retirada informado não confere.');

    await porteiro.acao(moradora.nome, 'Confirmar retirada').click();
    await porteiro.preencher({ 'Código de retirada': pin });
    await porteiro.confirmar('Confirmar retirada');
    await porteiro.deveAvisar('Retirada da entrega confirmada com sucesso!');
  });

  await porteiro.acao(moradora.nome, 'Ver detalhes').click();
  await expect(porteiro.page.getByText('Linha do tempo')).toBeVisible();
  await expect(porteiro.page.getByText('Entrega retirada')).toBeVisible();
  await expect(porteiro.page.getByText('Retirada por '+moradora.nome).first()).toBeVisible();
  await expect(porteiro.page.getByText('Carlos Pereira').first()).toBeVisible();
  await expect(porteiro.botao('Salvar alterações')).toHaveCount(0);
  await porteiro.fotografar('14-entrega-retirada');

  await telaDaMoradora.ir('/entregas');
  await expect(telaDaMoradora.linhas('Caixa grande e frágil')).toHaveCount(0);
  await telaDaMoradora.page.getByRole('button',{name:/Histórico/}).click();
  await expect(telaDaMoradora.linhas('Caixa grande e frágil')).toContainText('Retirada');
});

test('entrega: fluxo rápido notifica ao criar por padrão', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await registrarEntrega(tela, 'Ana Souza', 'Pacote rápido', true);

  await tela.pesquisar('Pacote rápido');
  await expect(tela.linhas('Pacote rápido')).toContainText('Notificada');
});

test('entrega: a tela de detalhes permite editar, avisar e confirmar a retirada', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await registrarEntrega(tela, 'Ana Souza', 'Pacote pelos detalhes', false);
  await tela.pesquisar('Pacote pelos detalhes');
  await tela.linhas('Pacote pelos detalhes').click();
  await expect(tela.page.getByText('Linha do tempo')).toBeVisible();
  await expect(tela.page.getByRole('link', { name: 'Editar', exact: true })).toBeVisible();

  await tela.botao('Notificar morador').click();
  await tela.confirmar('Enviar aviso');
  await tela.deveAvisar('Notificação enviada para o morador com sucesso!');

  await expect(tela.page.getByText('Lembrete automático previsto')).toBeVisible();
  await tela.botao('Confirmar retirada').click();
  await tela.page.getByRole('checkbox',{name:'Destinatário sem código'}).check();
  await tela.preencher({'Motivo da retirada sem código':'Sem celular'});
  await tela.page.getByRole('checkbox',{name:'Conferi o documento com foto'}).check();
  await tela.confirmar('Confirmar retirada');
  await tela.deveAvisar('Retirada da entrega confirmada com sucesso!');
  await expect(tela.page.getByText('Entrega retirada')).toBeVisible();
  await expect(tela.botao('Confirmar retirada')).toHaveCount(0);
  await expect(tela.page.getByText('Lembrete automático previsto')).toHaveCount(0);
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

  await registrarEntrega(tela, morador.nome, 'Envelope', false);

  await tela.excluir('/moradores', morador.nome);
  await tela.deveAvisar('Este morador não pode ser removido');

  await tela.deveExcluir('/entregas', morador.nome);
  await tela.deveExcluir('/moradores', morador.nome);
});

test('entrega: o administrador vê todos os condomínios, mas não registra', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO);
  await tela.ir('/entregas');
  await expect(tela.page.getByRole('link', { name: 'Nova entrega' })).toHaveCount(0);

  for (const morador of ['Ana Souza', 'Paulo Lima']) {
    await tela.pesquisar(morador);
    await expect(tela.linhas(morador).first()).toBeVisible();
  }

  await tela.ir('/entregas/novo');
  await tela.deveEstarEm('/inicio');
});

async function registrarEntrega(tela: Tela, morador: string, descricao: string, notificarAoCriar: boolean): Promise<void> {
  await tela.ir('/entregas/novo');
  await tela.escolher('Transportadora', TRANSPORTADORA);
  await tela.escolher('Morador', new RegExp(morador));
  await tela.preencher({ 'Descrição': descricao });
  if (!notificarAoCriar) {
    await tela.page.getByRole('checkbox', { name: /Notificar morador/ }).uncheck();
  }
  await tela.salvar();
}

test('a fila de atrasadas mostra o lembrete do envelope e mantém o filtro ao voltar', async ({ tela }) => {
  await tela.entrarNoSistema(LOGINS.funcionario, SENHA_DE_DEMONSTRACAO);
  await tela.page.getByRole('link', { name: /^\d+ atrasadas?$/ }).click();
  const filtro = tela.page.getByRole('button', { name: /^Atrasadas/ });
  await expect(filtro).toHaveAttribute('aria-pressed', 'true');
  await expect(tela.linhas('Lembrete enviado').first()).toContainText('Envelope');
  await tela.linhas('Lembrete enviado').first().click();
  await expect(tela.page.getByText('Lembrete automático enviado')).toHaveCount(1);
  await expect(tela.page.getByText('Morador notificado')).toBeVisible();
  await tela.page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await expect(filtro).toHaveAttribute('aria-pressed', 'true');
});
