import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import rotas from './transportadoras.routes';

/** Confere aqui, na lista mais simples, o que a tabela compartilhada faz em todas. */
describe('Lista de transportadoras', () => {
  const NOMES = [
    'Zeta',
    'Ágil 10',
    'Ágil 2',
    'Beta',
    'Correios',
    'Delta',
    'Expressa',
    'Fácil',
    'Gama',
    'Helio',
    'Ícaro',
    'Jato'
  ];
  const TRANSPORTADORAS = NOMES.map((nome, i) => ({ id: i + 1, nome, cnpj: null, email: null, telefone: null }));

  async function abrir(endereco = '/transportadoras', dados: object[] = TRANSPORTADORAS): Promise<TelaDeTeste> {
    const tela = await abrirTela(endereco, [{ path: 'transportadoras', children: rotas }]);
    await tela.responder('transportadoras', dados);
    return tela;
  }

  it('se a consulta falha, diz que falhou, e não que está vazia, e permite tentar de novo', async () => {
    const tela = await abrirTela('/transportadoras', [{ path: 'transportadoras', children: rotas }]);
    expect(tela.texto).toContain('Carregando…');

    await tela.responder('transportadoras', {}, 500);
    expect(tela.texto).toContain('Não foi possível carregar a lista.');
    expect(tela.texto).not.toContain('Nenhum registro encontrado.');

    await tela.clicar('Tentar novamente');
    await tela.responder('transportadoras', TRANSPORTADORAS);
    expect(tela.linhas().length).toBe(10);
    expect(tela.texto).not.toContain('Não foi possível carregar a lista.');
  });

  it('avisa quando não há registros', async () => {
    expect((await abrir('/transportadoras', [])).texto).toContain('Nenhuma transportadora cadastrada');
  });

  it('exibe registros com campos opcionais vazios', async () => {
    expect((await abrir()).linhas()[4]).toContain('Correios');
  });

  it('pesquisa sem exigir acentos e guarda a pesquisa no endereço', async () => {
    const tela = await abrir();
    await tela.pesquisar('agil');

    expect(tela.linhas().length).toBe(2);
    expect(tela.endereco).toBe('/transportadoras?pesquisa=agil');

    await tela.pesquisar('');
    expect(tela.endereco).toBe('/transportadoras');
  });

  it('ordena sem diferenciar acentos e com os números na ordem natural', async () => {
    const tela = await abrir();
    tela.elemento.querySelector<HTMLElement>('.mat-sort-header-container')!.click();
    await tela.atualizar();

    expect(
      tela
        .linhas()
        .slice(0, 3)
        .map(linha => linha.trim())
    ).toEqual([expect.stringContaining('Ágil 2'), expect.stringContaining('Ágil 10'), expect.stringContaining('Beta')]);
    expect(tela.endereco).toBe('/transportadoras?ordem=nome');
  });

  it('troca de página, e uma pesquisa volta para a primeira', async () => {
    const tela = await abrir();
    await tela.clicar('Próxima página');

    expect(tela.linhas().length).toBe(2);
    expect(tela.endereco).toBe('/transportadoras?pagina=2');

    await tela.pesquisar('e');
    expect(tela.endereco).toBe('/transportadoras?pesquisa=e');
    expect(tela.linhas()[0]).toContain('Zeta');
  });

  it('abre como o endereço pede', async () => {
    const tela = await abrir('/transportadoras?pagina=2&ordem=-nome');
    expect(tela.linhas().map(linha => linha.trim())).toEqual([
      expect.stringContaining('Ágil 10'),
      expect.stringContaining('Ágil 2')
    ]);
  });

  it('ignora valores estranhos no endereço', async () => {
    const tela = await abrir('/transportadoras?pagina=-3&itens=abc&ordem=naoExiste');
    expect(tela.linhas().length).toBe(10);
    expect(tela.linhas()[0]).toContain('Zeta');
  });

  it('mostra a última página que existe quando a lista encolhe', async () => {
    const tela = await abrir('/transportadoras?pagina=2', TRANSPORTADORAS.slice(0, 3));
    expect(tela.linhas().length).toBe(3);
  });
});
