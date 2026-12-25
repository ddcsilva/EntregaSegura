import { expect, test } from '@playwright/test';
import { spawn } from 'node:child_process';

// A recusa é uma exceção não tratada. No Linux, sem este limite, o sistema a registraria como um travamento a cada execução
const COMANDO = process.platform === 'linux' ? ['prlimit', '--core=1', 'dotnet'] : ['dotnet'];
const AVISO = 'A seção ModoDeTeste só pode ser usada em Development';

// A mesma API publicada que está sendo testada, agora com a configuração mínima de produção
function iniciarEmProducao(modoDeTeste: Record<string, string>): Promise<{ iniciou: boolean; saida: string }> {
  const api = spawn(COMANDO[0], [...COMANDO.slice(1), 'EntregaSegura.API.dll'], {
    cwd: process.env.E2E_PASTA_DA_API,
    env: {
      ...process.env,
      ASPNETCORE_ENVIRONMENT: 'Production',
      ASPNETCORE_URLS: 'http://127.0.0.1:0',
      ConnectionStrings__DefaultConnection: 'Server=banco.invalid;Database=nenhum',
      Jwt__Chave: 'chave-usada-somente-nos-testes-automatizados',
      Email__Servidor: 'smtp.invalid',
      Email__Usuario: 'usuario',
      Email__Senha: 'senha',
      Email__Remetente: 'remetente@exemplo.com.br',
      ...modoDeTeste
    }
  });

  return new Promise((resolver, rejeitar) => {
    let saida = '';
    const ler = (parte: Buffer) => {
      saida += parte;
      if (saida.includes('Now listening on')) api.kill();
    };

    api.stdout.on('data', ler);
    api.stderr.on('data', ler);
    api.once('error', rejeitar);
    api.once('close', () => resolver({ iniciou: saida.includes('Now listening on'), saida }));
  });
}

test('em produção, a API se recusa a iniciar com o e-mail desligado', async () => {
  const { iniciou, saida } = await iniciarEmProducao({ ModoDeTeste__EmailDesligado: 'true' });

  expect(iniciou).toBe(false);
  expect(saida).toContain(AVISO);
});

test('em produção, a API se recusa a iniciar com a senha provisória fixa', async () => {
  const { iniciou, saida } = await iniciarEmProducao({ ModoDeTeste__SenhaProvisoria: process.env.E2E_SENHA_PROVISORIA! });

  expect(iniciou).toBe(false);
  expect(saida).toContain(AVISO);
  expect(saida).not.toContain(process.env.E2E_SENHA_PROVISORIA!);
});

test('em produção, a API inicia com o modo de teste desligado', async () => {
  const { iniciou, saida } = await iniciarEmProducao({});

  expect(iniciou, saida).toBe(true);
});
