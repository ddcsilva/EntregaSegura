import { BOA_VISTA, JARDIM_DAS_FLORES, LOGINS, SENHA_DE_DEMONSTRACAO, SENHA_PROVISORIA, criarCnpj, criarPessoa, hoje } from '../apoio/dados';
import { expect, test } from '../apoio/teste';

test.describe('administrador', () => {
  test.beforeEach(({ tela }) => tela.entrarNoSistema(LOGINS.administrador, SENHA_DE_DEMONSTRACAO));

  test('condomínio: cria com as unidades, edita e pagina', async ({ tela }) => {
    const nome = 'Residencial Aurora';

    await tela.ir('/condominios/novo');
    await tela.page.locator('app-moldura-de-formulario button[type=submit]').click();
    await expect(tela.page.getByText('Este campo é obrigatório.').first()).toBeVisible();

    await tela.preencher({ 'Nome': nome, 'CNPJ': criarCnpj('AB12CD34EF56'), 'E-mail': 'aurora@exemplo.com.br', 'Telefone': '11970010001' });
    await expect(tela.campo('CNPJ')).toHaveValue(/^AB\.12C\.D34\/EF56-\d{2}$/);
    await expect(tela.campo('Telefone')).toHaveValue('(11) 97001-0001');

    await test.step('CEP preenche o endereço', async () => {
      await tela.preencher({ 'CEP': '99999999' });
      await tela.deveAvisar('CEP não encontrado!');

      await tela.preencher({ 'CEP': '37925000' });
      await expect(tela.campo('Cidade')).toHaveValue('Piumhi');
      await expect(tela.campo('Logradouro')).toHaveValue('');

      await tela.preencher({ 'CEP': '01001000' });
      await expect(tela.campo('Logradouro')).toHaveValue('Praça da Sé');
    });

    await tela.preencher({ 'Número': 50, 'Quantidade de blocos': 2, 'Andares por bloco': 2, 'Unidades por andar': 11 });
    await expect(tela.page.getByText('O valor máximo é 10.')).toBeVisible();
    await tela.preencher({ 'Unidades por andar': 3 });
    await expect(tela.page.locator('.previa')).toContainText('12 unidades');
    await tela.botao('Aumentar Andares por bloco').click();
    await expect(tela.page.locator('.previa')).toContainText('18 unidades');
    await tela.botao('Diminuir Andares por bloco').click();
    await expect(tela.page.locator('.previa')).toContainText('12 unidades');
    await tela.fotografar('08-condominio-novo');

    await tela.salvarCondominioNovo('Criar unidades');
    await tela.deveAvisar('Unidades criadas com sucesso!');

    await tela.ir('/unidades');
    await tela.linhas(nome).click();
    await expect(tela.page.locator('.bloco')).toHaveCount(2);
    await expect(tela.page.locator('.porta')).toHaveCount(6);
    await tela.page.locator('.bloco').last().click();
    await expect(tela.page.locator('.porta')).toHaveCount(6);
    await tela.fotografar('09-unidades-criadas');

    await tela.abrirEdicao('/condominios', nome);
    await tela.preencher({ 'Unidades por andar': 2 });
    await tela.page.locator('app-moldura-de-formulario button[type=submit]').click();
    await tela.deveAvisar('Existem unidades cadastradas além das novas quantidades');
    await tela.preencher({ 'Unidades por andar': 4 });
    await tela.salvar();
  });

  test('condomínio: exclui só quando não há vínculos', async ({ tela }) => {
    const nome = 'Residencial Temporário';

    await tela.ir('/condominios/novo');
    await tela.preencher({
      'Nome': nome, 'CNPJ': criarCnpj('ZZ9988776655'), 'E-mail': 'temporario@exemplo.com.br', 'Telefone': '11970010002', 'CEP': '01001000'
    });
    await expect(tela.campo('Logradouro')).toHaveValue('Praça da Sé');
    await tela.preencher({ 'Número': 1, 'Quantidade de blocos': 1, 'Andares por bloco': 1, 'Unidades por andar': 1 });
    await tela.salvarCondominioNovo('Cancelar');

    await tela.deveExcluir('/condominios', nome);

    await tela.excluir('/condominios', BOA_VISTA);
    await tela.deveAvisar('Este condomínio não pode ser removido');
    await expect(tela.linhas(BOA_VISTA)).toHaveCount(1);
  });

  test('unidade: respeita o tamanho do condomínio, edita e exclui', async ({ tela }) => {
    // O Jardim das Flores tem 1 bloco, 3 andares e 4 unidades por andar, todas já cadastradas
    const linhaDoTerceiroAndar = (numero:number)=> tela.page.getByRole('button',{name:new RegExp('^Unidade '+numero+' .*3º andar')});
    const noTerceiroAndar=async(numero:number)=>{
      await tela.ir('/unidades?condominio=2');
      return linhaDoTerceiroAndar(numero);
    };
    await (await noTerceiroAndar(4)).click();
    await tela.botao('Excluir').click();
    await tela.confirmar('Cancelar');
    await tela.page.reload();
    await expect(tela.page.getByRole('heading',{name:'Unidade 4'})).toBeVisible();
    await tela.botao('Excluir').click();
    await tela.confirmar('Excluir');
    await tela.deveAvisar('Unidade excluída.');
    await (await noTerceiroAndar(3)).click();
    await tela.page.getByRole('link',{name:'Editar unidade'}).click();
    await expect(tela.page.getByText('Edição: ')).toBeVisible();
    await tela.preencher({ 'Número': 4 });
    await tela.salvar();
    await expect(await noTerceiroAndar(4)).toHaveCount(1);
    await expect(linhaDoTerceiroAndar(3)).toHaveCount(0);

    await tela.ir('/unidades/novo');
    await tela.escolher('Condomínio', JARDIM_DAS_FLORES);
    await tela.preencher({ 'Bloco': 1, 'Andar': 3, 'Número': 4 });
    await tela.page.locator('app-moldura-de-formulario button[type=submit]').click();
    await tela.deveAvisar('Já existe uma unidade com este número');
    await tela.preencher({ 'Número': 9 });
    await tela.page.locator('app-moldura-de-formulario button[type=submit]').click();
    await expect(tela.aviso('Houve um erro!')).toBeVisible();
    await tela.deveEstarEm('/unidades/novo');

    await tela.preencher({ 'Número': 3 });
    await tela.salvar();
    await expect(await noTerceiroAndar(3)).toHaveCount(1);
  });

  test('transportadora: cria só com nome e CNPJ, edita e exclui', async ({ tela }) => {
    await tela.ir('/transportadoras/novo');
    await tela.preencher({ 'Nome': 'Expressa Ltda', 'CNPJ': criarCnpj('EX12PR34ES56') });
    await tela.salvar();

    await tela.abrirEdicao('/transportadoras', 'Expressa Ltda');
    await tela.preencher({ 'Nome': 'Veloz Ltda', 'Telefone': '1132100001' });
    await tela.salvar();
    // A lista volta com a pesquisa de antes, que é pelo nome antigo
    await tela.pesquisar('Veloz Ltda');
    await expect(tela.linhas('Veloz Ltda')).toContainText('(11) 3210-0001');

    await tela.deveExcluir('/transportadoras', 'Veloz Ltda');

    await tela.excluir('/transportadoras', 'Transportadora Exemplo');
    await tela.deveAvisar('Esta transportadora não pode ser removida');
  });

  test('funcionário: cria, edita sem deslocar a data, demite e exclui', async ({ tela, abrirSessao }) => {
    const zelador = criarPessoa('Zeca Zelador', 10);

    await tela.ir('/funcionarios/novo');
    await tela.preencherPessoa({ ...zelador, cpf: '11111111111' });
    await expect(tela.page.getByText('O CPF informado é inválido.')).toBeVisible();
    await tela.preencherPessoa(zelador);
    await tela.escolher('Condomínio', BOA_VISTA);
    await tela.escolher('Cargo', 'Zelador');
    await tela.preencher({ 'Data de admissão': '05/08/2026' });
    await tela.fotografar('10-funcionario-novo');
    await tela.salvar();

    for (let edicao = 0; edicao < 2; edicao++) {
      await tela.abrirEdicao('/funcionarios', zelador.nome);
      await expect(tela.campo('Data de admissão')).toHaveValue('05/08/2026');
      await tela.salvar();
    }

    const telaDoZelador = await abrirSessao();
    await telaDoZelador.entrar(zelador.email, SENHA_PROVISORIA);
    await telaDoZelador.deveEstarEm('/alterar-senha');

    await tela.abrirEdicao('/funcionarios', zelador.nome);
    await tela.preencher({ 'Data de demissão': hoje() });
    await tela.salvar();
    expect(await telaDoZelador.chamarApi('GET', '/api/usuario/me')).toBe(401);
    await telaDoZelador.entrar(zelador.email, SENHA_PROVISORIA);
    await telaDoZelador.deveAvisar('Seu acesso foi encerrado.');

    await tela.ir('/funcionarios');
    await tela.page.getByRole('button', { name: /^Todos/ }).click();
    await tela.pesquisar(zelador.nome);
    await tela.escolherAcao(zelador.nome, 'Excluir');
    await tela.confirmar('Excluir');
    await tela.deveAvisar('Registro excluído com sucesso!');
    await expect(tela.linhas(zelador.nome)).toHaveCount(0);
  });
});

test.describe('síndico', () => {
  test.beforeEach(({ tela }) => tela.entrarNoSistema(LOGINS.sindico, SENHA_DE_DEMONSTRACAO));

  test('condomínio: vê e edita só o seu', async ({ tela }) => {
    await tela.ir('/condominios');
    await expect(tela.page.getByRole('link', { name: 'Meu condomínio' })).toBeVisible();
    await expect(tela.page.getByRole('heading', { name: BOA_VISTA })).toBeVisible();
    await expect(tela.page.getByText(JARDIM_DAS_FLORES)).toHaveCount(0);
    await expect(tela.page.getByLabel('Mais ações')).toHaveCount(0);
    await expect(tela.page.getByRole('link', { name: 'Novo condomínio' })).toHaveCount(0);

    await tela.ir('/condominios/novo');
    await tela.deveEstarEm('/inicio');

    await tela.ir('/condominios');
    await tela.page.getByRole('link', { name: 'Editar condomínio' }).click();
    await expect(tela.page.getByText('Edição: ')).toBeVisible();
    await tela.preencher({ 'Número': 56 });
    await tela.salvar();
  });

  test('morador: cria, pesquisa sem acento, edita e exclui', async ({ tela, abrirSessao }) => {
    const morador = criarPessoa('Ângelo Araújo', 20);
    const novoEmail = 'angelo.novo@exemplo.com.br';

    await tela.ir('/moradores/novo');
    await tela.preencherPessoa(morador);
    await tela.escolher('Condomínio', BOA_VISTA);
    await tela.escolher('Unidade', 'Unidade 3, Bloco 2, 4º andar');
    await tela.preencher({ 'Ramal': 243 });
    await tela.salvar();

    await tela.pesquisar('angelo araujo');
    await expect(tela.linhas(morador.nome)).toContainText('Unidade 3, Bloco 2, 4º andar');
    await tela.fotografar('11-morador-criado');

    await test.step('trocar o e-mail troca o login', async () => {
      await tela.abrirEdicao('/moradores', morador.nome);
      await tela.preencher({ 'E-mail': novoEmail, 'Ramal': 244 });
      await tela.salvar();

      const telaDoMorador = await abrirSessao();
      await telaDoMorador.entrar(morador.email, SENHA_PROVISORIA);
      await telaDoMorador.deveAvisar('Usuário ou senha inválidos.');
      await telaDoMorador.entrar(novoEmail, SENHA_PROVISORIA);
      await telaDoMorador.deveEstarEm('/alterar-senha');
    });

    await tela.deveExcluir('/moradores', morador.nome);
  });

  test('funcionário: síndico gerencia zeladores do próprio condomínio, mas não síndicos', async ({ tela }) => {
    const zelador = criarPessoa('Jorge Zelador', 25);

    await tela.ir('/funcionarios');
    await expect(tela.linhas('José Almeida')).toHaveCount(1);
    await expect(tela.linhas('José Almeida').getByRole('link')).toHaveCount(0);
    await expect(tela.linhas('José Almeida').getByLabel('Mais ações')).toHaveCount(0);
    await tela.linhas('José Almeida').getByRole('button', { name: /José Almeida/ }).click();
    const ficha = tela.page.getByRole('dialog');
    await expect(ficha.getByText('Admissão')).toBeVisible();
    await expect(ficha.getByRole('link', { name: 'Editar' })).toHaveCount(0);
    await tela.page.keyboard.press('Escape');

    await tela.ir('/funcionarios/novo');
    await tela.preencherPessoa(zelador);
    await tela.escolher('Cargo', 'Zelador');
    await tela.preencher({ 'Data de admissão': '05/08/2026' });
    await tela.salvar();

    await tela.abrirEdicao('/funcionarios', zelador.nome);
    await tela.preencher({ 'Telefone': '11970000099' });
    await tela.salvar();

    await tela.deveExcluir('/funcionarios', zelador.nome);
  });
});
