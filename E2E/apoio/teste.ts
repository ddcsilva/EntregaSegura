import { expect, test as base, type BrowserContext } from '@playwright/test';
import { Tela } from './tela';

/** Respostas do ViaCEP usadas nos testes, para não depender do serviço externo. */
const CEPS: Record<string, object> = {
  '01001000': { logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' },
  '37925000': { logradouro: '', bairro: '', localidade: 'Piumhi', uf: 'MG' }
};

interface Recursos {
  /** Abre outra sessão, isolada, para uma segunda pessoa usar o sistema no mesmo teste. */
  abrirSessao: () => Promise<Tela>;
  tela: Tela;
}

/** Endereços que o navegador pode acessar: o próprio sistema e o ViaCEP, que aqui é simulado. */
const SERVIDORES = ['localhost', '127.0.0.1', 'viacep.com.br'];

/**
 * Todo teste falha se a API responder com erro interno, se o front registrar um erro no console
 * ou se alguma tela buscar algo em um servidor externo.
 */
export const test = base.extend<Recursos>({
  abrirSessao: async ({ browser }, use) => {
    const problemas: string[] = [];
    const contextos: BrowserContext[] = [];

    await use(async () => {
      const contexto = await browser.newContext();
      contextos.push(contexto);

      await contexto.route('https://viacep.com.br/**', rota => {
        if (rota.request().headers()['authorization']) problemas.push('O token foi enviado ao ViaCEP');

        const cep = /ws\/(\d{8})/.exec(rota.request().url())?.[1] ?? '';
        return rota.fulfill({ json: CEPS[cep] ?? { erro: 'true' }, headers: { 'Access-Control-Allow-Origin': '*' } });
      });

      const pagina = await contexto.newPage();
      pagina.on('pageerror', erro => problemas.push(`Erro no front: ${erro.message}`));
      pagina.on('console', mensagem => {
        // Respostas 4xx são esperadas nos testes de permissão
        if (mensagem.type() === 'error' && !mensagem.text().startsWith('Failed to load resource')) {
          problemas.push(`Console: ${mensagem.text()}`);
        }
      });
      pagina.on('request', pedido => {
        const { protocol, hostname } = new URL(pedido.url());
        if (protocol.startsWith('http') && !SERVIDORES.includes(hostname)) problemas.push(`Acesso externo: ${pedido.url()}`);
      });
      pagina.on('response', resposta => {
        if (resposta.status() >= 500) problemas.push(`HTTP ${resposta.status()} em ${resposta.request().method()} ${resposta.url()}`);
      });

      return new Tela(pagina);
    });

    for (const contexto of contextos) await contexto.close();
    expect(problemas).toEqual([]);
  },

  tela: async ({ abrirSessao }, use) => use(await abrirSessao())
});

export { expect };
