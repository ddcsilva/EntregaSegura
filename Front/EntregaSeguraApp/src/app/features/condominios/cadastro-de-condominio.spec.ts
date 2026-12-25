import { TestRequest } from '@angular/common/http/testing';
import { abrirTela, TelaDeTeste } from '@testes/abrir-tela';
import rotas from './condominios.routes';

describe('Busca de CEP', () => {
  const SE = { logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' };
  const buscas = (tela: TelaDeTeste): TestRequest[] => tela.api.match(({ url }) => url.includes('viacep.com.br'));
  const abrir = () => abrirTela('/condominios/novo', [{ path: 'condominios', children: rotas }]);

  it('digitar o CEP e apertar "Buscar CEP" em seguida faz uma busca só', async () => {
    const tela = await abrir();
    await tela.preencher({ CEP: '01001000' });
    await tela.clicar('Buscar CEP');

    const [busca, ...outras] = buscas(tela);
    expect(outras).toEqual([]);
    expect(busca.request.url).toBe('https://viacep.com.br/ws/01001000/json/');

    busca.flush(SE);
    await tela.atualizar();
    expect(tela.campo('Logradouro').value).toBe('Praça da Sé');
    expect(tela.texto).toContain('SP');
  });

  it('passar pelo campo sem mudar o CEP não busca de novo; o botão, sim', async () => {
    const tela = await abrir();
    await tela.preencher({ CEP: '01001000' });
    buscas(tela)[0].flush(SE);
    await tela.preencher({ Logradouro: 'Praça da Sé, lado par', CEP: '01001000' });

    expect(buscas(tela)).toEqual([]);
    expect(tela.campo('Logradouro').value).toBe('Praça da Sé, lado par');

    await tela.clicar('Buscar CEP');
    expect(buscas(tela).length).toBe(1);
  });

  it('um CEP novo cancela a busca anterior', async () => {
    const tela = await abrir();
    await tela.preencher({ CEP: '01001000' });
    const [primeira] = buscas(tela);
    await tela.preencher({ CEP: '20040002' });

    expect(primeira.cancelled).toBe(true);
    expect(buscas(tela).length).toBe(1);
  });

  it('avisa quando o CEP não existe e quando o serviço falha, e continua funcionando', async () => {
    const tela = await abrir();
    await tela.preencher({ CEP: '99999999' });
    buscas(tela)[0].flush({ erro: 'true' });
    await tela.atualizar();
    expect(tela.sobreposicao.textContent).toContain('CEP não encontrado!');

    await tela.clicar('Buscar CEP');
    buscas(tela)[0].flush('', { status: 503, statusText: 'Fora do ar' });
    await tela.atualizar();
    expect(tela.sobreposicao.textContent).toContain('Preencha o endereço manualmente.');

    await tela.clicar('Buscar CEP');
    expect(buscas(tela).length).toBe(1);
  });

  it('não busca um CEP incompleto', async () => {
    const tela = await abrir();
    await tela.preencher({ CEP: '0100' });
    await tela.clicar('Buscar CEP');

    expect(buscas(tela)).toEqual([]);
  });
});
