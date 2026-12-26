import { TestBed } from '@angular/core/testing';
import { Perfil } from '@app/core/sessao/perfil';
import { paraDataIso } from '@app/shared/datas/datas';
import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import rotas from './entregas.routes';

const ENTREGA = {
  id: 7,
  descricao: 'Caixa',
  dataRecebimento: '2026-08-05',
  dataHoraRegistro: '2026-08-05T12:00:00Z',
  dataNotificacao: null,
  dataRetirada: null,
  observacoes: null,
  status: 'Recebida',
  condominioId: 1,
  nomeCondominio: 'Boa Vista',
  transportadoraId: 1,
  nomeTransportadora: 'Correios',
  moradorId: 1,
  nomeMorador: 'Zélia Souza',
  emailMorador: 'zelia@exemplo.com.br',
  funcionarioId: 3,
  nomeFuncionario: 'Paulo',
  descricaoUnidade: 'Unidade 1',
  codigoRetirada: null,
  retiradoPor: null,
  funcionarioRetiradaId: null,
  nomeFuncionarioRetirada: null
};

describe('Entregas', () => {
  async function abrirLista(perfil: Perfil, entregas: object[]): Promise<TelaDeTeste> {
    const tela = await abrirTela('/entregas', [{ path: 'entregas', children: rotas }], perfil);
    const filtro = perfil === Perfil.Morador ? 'pendentes' : 'todas';
    await tela.responder('entregas/pagina?status=' + filtro + '&pagina=1&itens=10', {
      itens: entregas,
      total: entregas.length,
      totais: { [filtro]: entregas.length }
    });
    return tela;
  }

  async function abrirEdicao(entrega: object): Promise<TelaDeTeste> {
    const tela = await abrirTela('/entregas/7/editar', [{ path: 'entregas', children: rotas }], Perfil.Funcionario);
    await tela.responder('entregas/7', entrega);
    await tela.responder('moradores/resumo?condominioId=1', []);
    await tela.responder('transportadoras', [{ id: 1, nome: 'Correios' }]);
    return tela;
  }

  it('solicita a fila de atrasadas e preserva a ordem da API', async () => {
    const data = new Date();
    data.setDate(data.getDate() - 4);
    const recente = { ...ENTREGA, diasParaAtraso: 3, dataRecebimento: paraDataIso(data) };
    const tela = await abrirTela(
      '/entregas?status=atrasadas',
      [{ path: 'entregas', children: rotas }],
      Perfil.Funcionario
    );
    await tela.responder('entregas/pagina?status=atrasadas&pagina=1&itens=10', {
      total: 2,
      totais: { atrasadas: 2 },
      itens: [
        {
          ...recente,
          id: 10,
          descricao: 'Envelope antigo',
          dataRecebimento: '2020-01-01',
          status: 'Notificada',
          ultimoAviso: { tipo: 'Lembrete', enviado: false, instante: '2020-01-05T13:00:00Z' }
        },
        recente
      ]
    });
    expect(tela.linhas()).toHaveLength(2);
    expect(tela.linhas()[0]).toContain('Envelope antigo');
    expect(tela.linhas()[0]).toContain('Falha no envio');
    expect(tela.linhas()[1]).toContain('Caixa');
  });

  it('o morador vê apenas a ação de ver detalhes, sem editar, excluir ou criar', async () => {
    const tela = await abrirLista(Perfil.Morador, [ENTREGA]);

    expect(tela.linhas().length).toBe(1);
    const acoes = tela.elemento.querySelectorAll('td:last-child a, td:last-child button');
    expect(Array.from(acoes, acao => acao.textContent?.trim())).toEqual(['Ver detalhes']);
    expect(tela.texto).not.toContain('Nova entrega');
  });

  it.each([
    ['Recebida', ['Confirmar retirada', 'Editar', 'Excluir']],
    ['Notificada', ['Reenviar aviso', 'Editar']]
  ])('a exclusão só aparece enquanto o morador não foi notificado: %s', async (status, opcoes) => {
    const tela = await abrirLista(Perfil.Funcionario, [{ ...ENTREGA, status }]);

    expect(await tela.abrirMaisAcoes()).toEqual(opcoes);
    expect(tela.texto).toContain('Nova entrega');
  });

  it('a exclusão começa com o foco em "Cancelar" e recarrega a lista', async () => {
    const tela = await abrirLista(Perfil.Funcionario, [ENTREGA]);
    await tela.abrirMaisAcoes();
    await tela.clicar('Excluir', tela.sobreposicao);
    expect(document.activeElement?.textContent?.trim()).toBe('Cancelar');

    await tela.clicar('Excluir', tela.sobreposicao.querySelector<HTMLElement>('[role=dialog]')!);
    await tela.responder('entregas/7', {}, 200, 'DELETE');
    await tela.responder('entregas/pagina?status=todas&pagina=1&itens=10', {
      itens: [],
      total: 0,
      totais: { todas: 0 }
    });
    expect(tela.texto).toContain('Nenhuma entrega por aqui');
  });

  it('preserva o destinatário e a porta de origem mesmo após a mudança do morador', async () => {
    const tela = await abrirEdicao(ENTREGA);
    expect(tela.texto).toContain('Zélia Souza');
    expect(tela.texto).toContain('Unidade 1');
    await tela.clicar('Trocar');
    expect(tela.campo('Morador').value).toBe('');
  });

  it('grava a data como veio, sem deslocar o dia', async () => {
    const tela = await abrirEdicao(ENTREGA);
    expect(tela.campo('Data de recebimento').value).toBe('05/08/2026');
    await tela.clicar('Salvar alterações');

    expect(tela.api.expectOne({ method: 'PUT' }).request.body).toEqual({
      id: 7,
      transportadoraId: 1,
      moradorId: 1,
      descricao: 'Caixa',
      dataRecebimento: '2026-08-05',
      observacoes: null,
      notificarAoCriar: false
    });
  });

  it('uma data digitada errada diz qual é o formato, e não que o campo é obrigatório', async () => {
    const tela = await abrirEdicao(ENTREGA);
    await tela.preencher({ 'Data de recebimento': '31/02/2026' });

    expect(tela.texto).toContain('Informe uma data válida, no formato dd/mm/aaaa.');
    expect(tela.texto).not.toContain('Este campo é obrigatório.');
  });

  it('a tela de detalhes exibe a linha do tempo e o código de retirada para o morador', async () => {
    const tela = await abrirTela('/entregas/7', [{ path: 'entregas', children: rotas }], Perfil.Morador);
    await tela.responder('entregas/7', {
      ...ENTREGA,
      status: 'Notificada',
      dataNotificacao: '2026-08-05T13:00:00Z',
      codigoRetirada: '482910'
    });

    expect(tela.texto).toContain('Linha do tempo');
    expect(tela.texto).not.toContain('482910');
    await tela.clicar('Mostrar código');
    expect(tela.texto).toContain('482910');
    await tela.clicar('Ocultar código');
    expect(tela.texto).not.toContain('482910');
    expect(tela.texto).toContain('Morador notificado');
  });

  it('a tela de detalhes oferece as ações da portaria até a retirada, e nenhuma ao morador', async () => {
    const acoes = ['Editar', 'Notificar morador', 'Confirmar retirada'];
    const visiveis = async (perfil: Perfil, status: string): Promise<string[]> => {
      TestBed.resetTestingModule();
      const tela = await abrirTela('/entregas/7', [{ path: 'entregas', children: rotas }], perfil);
      await tela.responder('entregas/7', { ...ENTREGA, status });
      return acoes.filter(acao => tela.texto.includes(acao));
    };

    expect(await visiveis(Perfil.Funcionario, 'Recebida')).toEqual(acoes);
    expect(await visiveis(Perfil.Funcionario, 'Retirada')).toEqual([]);
    expect(await visiveis(Perfil.Morador, 'Recebida')).toEqual([]);
  });
});
