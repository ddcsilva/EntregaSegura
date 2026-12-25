import { expect, type Locator, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import type { Pessoa } from './dados';

const PASTA_DOS_PRINTS = fileURLToPath(new URL('../resultado/prints/', import.meta.url));

/**
 * Ações de uma pessoa no sistema. Os elementos são achados pelo rótulo e pelo papel, e não por classes
 * do Angular Material, que mudam entre versões.
 */
export class Tela {
  constructor(public readonly page: Page) { }

  public campo(rotulo: string): Locator {
    // O asterisco dos campos obrigatórios faz parte do rótulo
    const escapado = rotulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page.getByLabel(new RegExp(`^\\s*${escapado}\\s*\\*?\\s*$`));
  }

  public botao(nome: string): Locator {
    return this.page.getByRole('button', { name: nome, exact: true });
  }

  public itemDoMenu(nome: string): Locator {
    return this.page.getByRole('navigation').getByRole('link', { name: nome, exact: true });
  }

  public linhas(texto: string | RegExp): Locator {
    return this.page.getByRole('row').filter({ hasText: texto });
  }

  /** Botão ou link de uma linha da lista, como "Editar" ou "Excluir". */
  public acao(linha: string, nome: string): Locator {
    return this.linhas(linha).getByLabel(nome, { exact: true });
  }

  public async ir(caminho: string): Promise<void> {
    await this.page.goto(caminho);
    await this.aguardarCarregamento();
  }

  /** Confere o caminho. Os parâmetros, como a pesquisa de uma lista, têm testes próprios. */
  public async deveEstarEm(caminho: string): Promise<void> {
    await expect(this.page).toHaveURL(url => url.pathname === caminho);
    await this.aguardarCarregamento();
  }

  public async entrar(login: string, senha: string): Promise<void> {
    await this.ir('/login');
    await this.preencher({ 'E-mail ou usuário': login, 'Senha': senha });
    await this.botao('Entrar').click();
  }

  public async entrarNoSistema(login: string, senha: string): Promise<void> {
    await this.entrar(login, senha);
    await this.deveEstarEm('/inicio');
  }

  public async sair(): Promise<void> {
    await this.botao('Sair').click();
    await this.deveEstarEm('/login');
  }

  public async preencher(valores: Record<string, string | number>): Promise<void> {
    for (const [rotulo, valor] of Object.entries(valores)) {
      await this.campo(rotulo).fill(String(valor));
      await this.campo(rotulo).blur();
    }
  }

  public async preencherPessoa(pessoa: Pessoa): Promise<void> {
    await this.preencher({ 'Nome': pessoa.nome, 'CPF': pessoa.cpf, 'Telefone': pessoa.telefone, 'E-mail': pessoa.email });
  }

  public async escolher(rotulo: string, opcao: string | RegExp): Promise<void> {
    await this.campo(rotulo).click();
    await this.page.getByRole('option', { name: opcao, exact: true }).click();
    await expect(this.page.getByRole('option')).toHaveCount(0);
  }

  public async salvar(): Promise<void> {
    await this.botao('Salvar').click();
    await this.deveAvisar('Registro salvo com sucesso!');
    await this.aguardarCarregamento();
  }

  /** Salva um condomínio novo. A pergunta sobre as unidades abre por cima do aviso, que por isso não é fechado. */
  public async salvarCondominioNovo(resposta: 'Confirmar' | 'Cancelar'): Promise<void> {
    await this.botao('Salvar').click();
    await expect(this.aviso('Registro salvo com sucesso!')).toBeVisible();
    await this.page.getByRole('dialog').getByRole('button', { name: resposta }).click();
    await expect(this.page.getByRole('dialog')).toHaveCount(0);
  }

  public async confirmar(): Promise<void> {
    await this.page.getByRole('dialog').getByRole('button', { name: 'Confirmar' }).click();
    await expect(this.page.getByRole('dialog')).toHaveCount(0);
  }

  /** Mensagem no canto da tela. */
  public aviso(mensagem: string | RegExp): Locator {
    return this.page.locator('mat-snack-bar-container').filter({ hasText: mensagem });
  }

  /** Confere a mensagem e a fecha, para não confundir com a próxima. */
  public async deveAvisar(mensagem: string): Promise<void> {
    await expect(this.aviso(mensagem)).toBeVisible();
    await this.aviso(mensagem).getByLabel('Fechar aviso').click();
    await expect(this.aviso(mensagem)).toHaveCount(0);
  }

  public async pesquisar(texto: string): Promise<void> {
    await this.page.getByRole('searchbox', { name: 'Pesquisar' }).fill(texto);
  }

  public async abrirEdicao(lista: string, linha: string): Promise<void> {
    await this.ir(lista);
    await this.pesquisar(linha);
    await this.acao(linha, 'Editar').click();
    await expect(this.page.getByText('Edição: ')).toBeVisible();
    await this.aguardarCarregamento();
  }

  public async excluir(lista: string, linha: string): Promise<void> {
    await this.ir(lista);
    await this.pesquisar(linha);
    await this.acao(linha, 'Excluir').click();
    await this.confirmar();
  }

  public async deveExcluir(lista: string, linha: string): Promise<void> {
    await this.excluir(lista, linha);
    await this.deveAvisar('Registro excluído com sucesso!');
    await expect(this.linhas(linha)).toHaveCount(0);
  }

  public async trocarSenha(atual: string, nova: string): Promise<void> {
    await this.preencher({ 'Senha atual': atual, 'Nova senha': nova, 'Confirme a nova senha': nova });
    await this.botao('Salvar').click();
    await this.deveAvisar('Senha alterada com sucesso!');
    await this.deveEstarEm('/inicio');
  }

  /** Chama a API com o token desta sessão, sem passar pelas telas, e devolve o código da resposta. */
  public chamarApi(metodo: string, rota: string): Promise<number> {
    return this.page.evaluate(async ([method, url]) => {
      const resposta = await fetch(url, {
        method,
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' },
        body: ['POST', 'PUT'].includes(method) ? '{"id":999999}' : undefined
      });
      return resposta.status;
    }, [metodo, rota]);
  }

  /** Salva um print em resultado/prints. */
  public async fotografar(nome: string): Promise<void> {
    await this.aguardarCarregamento();
    await this.page.screenshot({ path: `${PASTA_DOS_PRINTS}${nome}.png`, animations: 'disabled' });
  }

  private async aguardarCarregamento(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.getByRole('progressbar')).toHaveCount(0);
    await expect(this.page.getByText('Carregando…')).toHaveCount(0);
  }
}
