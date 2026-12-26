import { Component } from '@angular/core';
import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import rotas from './transportadoras.routes';

@Component({ selector: 'app-outra-tela', template: 'Outra tela' })
class OutraTela {}

/** Confere aqui, na tela mais simples, o que `criarCadastro` faz em todas. */
describe('Cadastro de transportadora', () => {
  const VELOZ = { id: 3, nome: 'Veloz', cnpj: '11222333000181', email: null, telefone: null };
  const abrir = (endereco: string): Promise<TelaDeTeste> =>
    abrirTela(endereco, [
      { path: 'transportadoras', children: rotas },
      { path: 'outra', component: OutraTela }
    ]);

  async function abrirEdicao(): Promise<TelaDeTeste> {
    const tela = await abrir('/transportadoras/3');
    await tela.responder('transportadoras/3', VELOZ);
    return tela;
  }

  it('com dados inválidos, aponta os campos e não chama a API', async () => {
    const tela = await abrir('/transportadoras/novo');
    await tela.clicar('Cadastrar transportadora');

    expect(tela.texto).toContain('Este campo é obrigatório.');
    expect(document.activeElement).toBe(tela.campo('Nome'));
    tela.api.verify();
  });

  it('salva, avisa e volta para a lista sem perguntar sobre alterações', async () => {
    const tela = await abrir('/transportadoras/novo');
    await tela.preencher({ Nome: 'Veloz', CNPJ: '11222333000181' });
    await tela.clicar('Cadastrar transportadora');

    const requisicao = tela.api.expectOne({ method: 'POST' });
    expect(requisicao.request.body).toEqual({ nome: 'Veloz', cnpj: '11222333000181', email: null, telefone: null });
    requisicao.flush(VELOZ);
    await tela.atualizar();

    expect(tela.sobreposicao.textContent).toContain('Registro salvo com sucesso!');
    expect(tela.sobreposicao.querySelector('mat-dialog-container')).toBeNull();
    expect(tela.endereco).toBe('/transportadoras');
  });

  it('não envia duas vezes com um clique duplo', async () => {
    const tela = await abrirEdicao();
    tela.botao('Salvar alterações').click();
    tela.botao('Salvar alterações').click();
    await tela.atualizar();

    tela.api.expectOne({ method: 'PUT' });
  });

  it('se a API recusa, mantém o que foi digitado', async () => {
    const tela = await abrirEdicao();
    await tela.preencher({ Nome: 'Outro nome' });
    await tela.clicar('Salvar alterações');
    await tela.responder('transportadoras/3', { errors: ['Nome já usado.'] }, 400, 'PUT');

    expect(tela.sobreposicao.textContent).toContain('Nome já usado.');
    expect(tela.endereco).toBe('/transportadoras/3');
    expect(tela.campo('Nome').value).toBe('Outro nome');
  });

  it('a resposta que chega depois de sair da tela não traz a pessoa de volta', async () => {
    const tela = await abrirEdicao();
    await tela.clicar('Salvar alterações');
    await tela.navegar('/outra');
    await tela.responder('transportadoras/3', VELOZ, 200, 'PUT');

    expect(tela.endereco).toBe('/outra');
    expect(tela.texto).toContain('Outra tela');
  });

  it('sair durante a consulta a cancela', async () => {
    const tela = await abrir('/transportadoras/3');
    const consulta = tela.api.expectOne({ method: 'GET' });
    await tela.navegar('/outra');

    expect(consulta.cancelled).toBe(true);
    expect(tela.endereco).toBe('/outra');
  });

  it('se o registro não existe, avisa e volta para a lista', async () => {
    const tela = await abrir('/transportadoras/3');
    await tela.responder('transportadoras/3', { errors: ['Transportadora não encontrada.'] }, 404);

    expect(tela.sobreposicao.textContent).toContain('Transportadora não encontrada.');
    expect(tela.endereco).toBe('/transportadoras');
  });

  it('pergunta antes de descartar alterações, com o foco em "Cancelar"', async () => {
    const tela = await abrirEdicao();
    await tela.preencher({ Nome: 'Outro nome' });

    await tela.navegar('/outra');
    expect(tela.sobreposicao.textContent).toContain('Sair sem salvar?');
    expect(document.activeElement?.textContent?.trim()).toBe('Cancelar');

    await tela.clicar('Cancelar', tela.sobreposicao);
    expect(tela.endereco).toBe('/transportadoras/3');
    expect(tela.campo('Nome').value).toBe('Outro nome');

    await tela.navegar('/outra');
    await tela.clicar('Sair sem salvar', tela.sobreposicao);
    expect(tela.endereco).toBe('/outra');
  });

  it('não pergunta nada quando não houve alteração, nem depois de limpar', async () => {
    const tela = await abrirEdicao();
    await tela.preencher({ Nome: 'Outro nome' });
    await tela.clicar('Limpar');
    expect(tela.campo('Nome').value).toBe('Veloz');

    await tela.navegar('/outra');
    expect(tela.endereco).toBe('/outra');
  });

  it('"Voltar" devolve a lista com a pesquisa que ela tinha', async () => {
    const tela = await abrir('/transportadoras?pesquisa=veloz');
    await tela.responder('transportadoras', [VELOZ]);
    await tela.clicar('Veloz');
    await tela.responder('transportadoras/3', VELOZ);
    await tela.clicar('Voltar');

    expect(tela.endereco).toBe('/transportadoras?pesquisa=veloz');
  });
});
