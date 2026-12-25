import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatAutocompleteHarness } from '@angular/material/autocomplete/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { Perfil } from '@app/core/sessao/perfil';
import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import rotas from './moradores.routes';

function criarMorador(id: number, unidadeId: number, nome: string, cpf: string, telefone: string) {
  return {
    id,
    ramal: 100 + id,
    unidadeId,
    condominioId: 2,
    nomeCondominio: 'Boa Vista',
    descricaoUnidade: `Unidade ${unidadeId}`,
    pessoa: { nome, cpf, telefone, email: `pessoa${id}@exemplo.com.br` }
  };
}

const ZELIA = criarMorador(1, 5, 'Zélia Souza', '52998224725', '11999998888');
const ANGELA = criarMorador(2, 6, 'Ângela Lima', '11144477735', '1133334444');

describe('Moradores', () => {
  const abrir = (endereco: string): Promise<TelaDeTeste> =>
    abrirTela(endereco, [{ path: 'moradores', children: rotas }], Perfil.Sindico);

  it('a pesquisa acha pelo nome, sem exigir acentos, e pelo telefone formatado', async () => {
    const tela = await abrir('/moradores');
    await tela.responder('moradores', [ZELIA, ANGELA]);

    for (const [termo, nome] of [
      ['angela', 'Ângela Lima'],
      ['(11) 99999-8888', 'Zélia Souza']
    ]) {
      await tela.pesquisar(termo);
      expect(tela.linhas(), termo).toEqual([expect.stringContaining(nome)]);
    }
  });

  describe('edição', () => {
    let tela: TelaDeTeste;

    const selecao = async (rotulo: string): Promise<MatSelectHarness> => {
      const campo = await TestbedHarnessEnvironment.loader(tela.harness.fixture).getHarness(
        MatFormFieldHarness.with({ floatingLabelText: new RegExp(`^${rotulo}`) })
      );
      return (await campo.getControl(MatSelectHarness))!;
    };

    const autoUnidade = async (): Promise<MatAutocompleteHarness> => {
      const campo = await TestbedHarnessEnvironment.loader(tela.harness.fixture).getHarness(
        MatFormFieldHarness.with({ floatingLabelText: /^Unidade/ })
      );
      return (await campo.getControl(MatAutocompleteHarness))!;
    };

    beforeEach(async () => {
      tela = await abrir('/moradores/1');
      await tela.responder('moradores/1', ZELIA);
      await tela.responder('condominios', [
        { id: 2, nome: 'Boa Vista' },
        { id: 3, nome: 'Aurora' }
      ]);
      await tela.responder('unidades/por-condominio/2', [{ id: 5, descricaoUnidade: 'Unidade 5' }]);
    });

    it('abre com a unidade do condomínio', async () => {
      expect(await (await autoUnidade()).getValue()).toBe('Unidade 5');
    });

    it('trocar o condomínio exige escolher outra unidade, entre as do novo condomínio', async () => {
      const condominio = await selecao('Condomínio');
      const escolha = condominio.clickOptions({ text: 'Aurora' });
      await tela.atualizar();
      await tela.responder('unidades/por-condominio/3', [{ id: 9, descricaoUnidade: 'Unidade 9' }]);
      await escolha;

      const unidade = await autoUnidade();
      expect(await unidade.getValue()).toBe('');

      await tela.clicar('Salvar');
      tela.api.expectNone({ method: 'PUT' });

      await unidade.focus();
      expect(await Promise.all((await unidade.getOptions()).map(opcao => opcao.getText()))).toEqual(['Unidade 9']);
    });

    it('limpar volta aos dados salvos', async () => {
      await tela.preencher({ Nome: 'Outro nome', Ramal: '999' });
      await tela.clicar('Limpar');

      expect(tela.campo('Nome').value).toBe('Zélia Souza');
      expect(tela.campo('Ramal').value).toBe('101');
      expect(await (await autoUnidade()).getValue()).toBe('Unidade 5');
    });

    it('reenviar o acesso pede confirmação e avisa', async () => {
      await tela.clicar('Reenviar acesso');
      await tela.clicar('Reenviar acesso', tela.sobreposicao);
      await tela.responder('moradores/1/reenviar-acesso', {}, 200, 'POST');

      expect(tela.sobreposicao.textContent).toContain('Os dados de acesso foram enviados por e-mail.');
    });

    it('avisa quando salva mas não consegue enviar a senha', async () => {
      await tela.clicar('Salvar');
      await tela.responder('moradores/1', { ...ZELIA, acessoEnviado: false }, 200, 'PUT');

      expect(tela.sobreposicao.textContent).toContain('não foi possível enviar o e-mail');
    });
  });
});
