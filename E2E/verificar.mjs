#!/usr/bin/env node
import { ensaiar } from './ensaio-migracao.mjs';
// Verificação de ponta a ponta: sobe banco, API e front descartáveis, percorre o sistema no Chrome e apaga tudo no final.
// Uso: node E2E/verificar.mjs [opções do Playwright], por exemplo: node E2E/verificar.mjs sindico --headed
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { servirFront } from './servidor-do-front.mjs';

const WINDOWS = process.platform === 'win32';
const ETIQUETA = 'entregasegura-e2e';
const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PASTA_E2E = join(RAIZ, 'E2E');
const PASTA_FRONT = join(RAIZ, 'Front', 'EntregaSeguraApp');
const RESULTADO = join(PASTA_E2E, 'resultado');
const LOG_DA_API = join(RESULTADO, 'api.log');

const temporaria = mkdtempSync(join(tmpdir(), `${ETIQUETA}-`));
const pastaDaApi = join(temporaria, 'api');
const pastaDoFront = join(temporaria, 'front');
const container = `${ETIQUETA}-${process.pid}`;
const filhos = new Set();
let motor;

// "exit" cobre todos os finais: sucesso, erro e Ctrl+C
process.on('exit', limpar);
for (const sinal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sinal, () => process.exit(130));

try {
  process.exitCode = await verificar();
} catch (erro) {
  console.error(`\n✘ ${erro.message}`);
  process.exitCode = 1;
}
process.exit();

async function verificar() {
  const inicio = Date.now();
  rmSync(RESULTADO, { recursive: true, force: true });
  mkdirSync(RESULTADO, { recursive: true });

  motor = encontrarMotorDeContainers();
  removerSobras();

  console.log('Preparando o ambiente descartável');
  const [conexao] = await todas([
    etapa('banco', subirBanco),
    etapa('API publicada', publicarApi),
    etapa('front compilado para produção', compilarFront),
    etapa('Playwright', () => instalarDependencias(PASTA_E2E))
  ]);

  const senhaProvisoria = 'Provisoria@123';
  const senhaDeDemonstracao = 'Demo@1234';
  const enderecoDaApi = await etapa('API no ar', () => subirApi(conexao, senhaProvisoria, senhaDeDemonstracao));
  if (process.env.E2E_MIGRACAO === '1') await etapa('restauração e migração em duas passagens', () => ensaiar({ executar, motor, container, conexao, raiz:RAIZ, temporaria, pastaDaApi }));
  const { endereco } = await servirFront(join(pastaDoFront, 'browser'), enderecoDaApi);

  console.log('\nPercorrendo o sistema no navegador');
  const codigo = await acompanhar(process.execPath, [join('node_modules', '@playwright', 'test', 'cli.js'), 'test', ...process.argv.slice(2)], {
    cwd: PASTA_E2E,
    env: {
      ...process.env,
      E2E_URL: endereco,
      E2E_PASTA_DA_API: pastaDaApi,
      E2E_SENHA_PROVISORIA: senhaProvisoria,
      E2E_SENHA_DE_DEMONSTRACAO: senhaDeDemonstracao
    }
  });

  console.log(`\n${codigo === 0 ? '✔ Tudo certo' : '✘ Há falhas'} em ${segundos(inicio)}`);
  console.log(`  Prints:    ${join(RESULTADO, 'prints')}`);
  console.log(`  Relatório: ${join(RESULTADO, 'relatorio', 'index.html')}`);
  console.log(`  Log da API: ${LOG_DA_API}`);

  return codigo;
}

function encontrarMotorDeContainers() {
  const encontrado = ['docker', 'podman'].find(nome => spawnSync(nome, ['info'], { stdio: 'ignore' }).status === 0);
  if (!encontrado) throw new Error('Inicie o Docker ou instale o Podman: o banco descartável roda em um contêiner.');
  return encontrado;
}

/** Remove contêineres de execuções interrompidas à força, sem tocar nos de uma execução em andamento. */
function removerSobras() {
  const { stdout } = spawnSync(motor, ['ps', '-a', '--filter', `label=${ETIQUETA}`, '--format', '{{.Names}}'], { encoding: 'utf8' });

  for (const nome of stdout.split('\n').filter(Boolean)) {
    if (!estaRodando(Number(nome.split('-').pop()))) removerContainer(nome);
  }
}

function estaRodando(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (erro) {
    return erro.code === 'EPERM';
  }
}

async function subirBanco() {
  // A mesma imagem do ambiente de desenvolvimento
  const imagem = /image:\s*(\S+)/.exec(readFileSync(join(RAIZ, 'compose.yaml'), 'utf8'))[1];
  const senha = `Aa1!${randomBytes(16).toString('hex')}`;

  await executar(motor, [
    'run', '--detach', '--name', container, '--label', ETIQUETA, '--publish', '127.0.0.1::1433',
    '--env', 'ACCEPT_EULA=Y', '--env', 'MSSQL_PID=Developer', '--env', 'MSSQL_MEMORY_LIMIT_MB=2048', '--env', 'MSSQL_SA_PASSWORD', imagem
  ], { env: { ...process.env, MSSQL_SA_PASSWORD: senha } });

  const porta = (await executar(motor, ['port', container, '1433/tcp'])).trim().split(':').pop();
  const consulta = '/opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "$MSSQL_SA_PASSWORD" -Q "SELECT 1" -b';

  await aguardar('o SQL Server responder', 120, () =>
    executar(motor, ['exec', container, 'bash', '-c', consulta]).then(() => true, () => false));

  return `Server=127.0.0.1,${porta};Database=EntregaSeguraE2E;User Id=sa;Password=${senha};TrustServerCertificate=True`;
}

function publicarApi() {
  return executar('dotnet', [
    'publish', 'src/EntregaSegura.API', '-c', 'Release', '-o', pastaDaApi,
    // Sem estas opções, os processos auxiliares da compilação continuariam abertos depois do fim
    '-nodeReuse:false', '-p:UseSharedCompilation=false'
  ], { cwd: join(RAIZ, 'Back') });
}

async function compilarFront() {
  await instalarDependencias(PASTA_FRONT);
  await npm(['run', 'build', '--', `--output-path=${pastaDoFront}`], PASTA_FRONT);
}

/** Só reinstala quando o package-lock.json mudou desde a última instalação. */
async function instalarDependencias(pasta) {
  const instalado = join(pasta, 'node_modules', '.package-lock.json');
  const atualizado = existsSync(instalado) && statSync(instalado).mtimeMs >= statSync(join(pasta, 'package-lock.json')).mtimeMs;

  if (!atualizado) await npm(['ci', '--no-audit', '--no-fund'], pasta);
}

function npm(argumentos, pasta) {
  return executar('npm', argumentos, { cwd: pasta, shell: WINDOWS, env: { ...process.env, NG_CLI_ANALYTICS: 'false' } });
}

async function subirApi(conexao, senhaProvisoria, senhaDeDemonstracao) {
  const log = openSync(LOG_DA_API, 'w');
  const api = iniciar('dotnet', ['EntregaSegura.API.dll'], {
    cwd: pastaDaApi,
    stdio: ['ignore', log, log],
    env: {
      ...process.env,
      ASPNETCORE_ENVIRONMENT: 'Development',
      ASPNETCORE_URLS: 'http://127.0.0.1:0',
      ConnectionStrings__DefaultConnection: conexao,
      Jwt__Chave: randomBytes(48).toString('base64'),
      Inicializacao__AplicarMigrations: 'true',
      Inicializacao__SenhaDosDadosDeDemonstracao: senhaDeDemonstracao,
      // São muitos logins por minuto; o limite tem teste próprio em EntregaSegura.API.Tests
      LimiteDeAutenticacao__TentativasPorMinuto: '1000',
      ModoDeTeste__EmailDesligado: 'true',
      ModoDeTeste__SenhaProvisoria: senhaProvisoria
    }
  });

  return aguardar('a API iniciar', 60, () => {
    const texto = readFileSync(LOG_DA_API, 'utf8');
    if (api.exitCode !== null) throw new Error(`A API não iniciou:\n${texto.slice(-3000)}`);
    return /Now listening on: (http:\S+)/.exec(texto)?.[1];
  });
}

async function etapa(nome, acao) {
  const inicio = Date.now();
  const retorno = await acao();
  console.log(`  ✔ ${nome} (${segundos(inicio)})`);
  return retorno;
}

/** Como Promise.all, mas espera todas terminarem, para que nada continue rodando durante a limpeza. */
async function todas(promessas) {
  const resultados = await Promise.allSettled(promessas);
  const falha = resultados.find(resultado => resultado.status === 'rejected');
  if (falha) throw falha.reason;
  return resultados.map(resultado => resultado.value);
}

async function aguardar(descricao, limiteEmSegundos, verificacao) {
  const fim = Date.now() + limiteEmSegundos * 1000;

  while (Date.now() < fim) {
    const retorno = await verificacao();
    if (retorno) return retorno;
    await esperar(300);
  }

  throw new Error(`Tempo esgotado: ${limiteEmSegundos} s esperando ${descricao}.`);
}

function iniciar(comando, argumentos, opcoes) {
  const processo = spawn(comando, argumentos, opcoes);
  filhos.add(processo);
  processo.once('close', () => filhos.delete(processo));
  return processo;
}

/** Executa em silêncio e devolve a saída, que só aparece na tela em caso de erro. */
function executar(comando, argumentos, opcoes = {}) {
  return new Promise((resolver, rejeitar) => {
    const processo = iniciar(comando, argumentos, { ...opcoes, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';

    processo.stdout.on('data', parte => saida += parte);
    processo.stderr.on('data', parte => saida += parte);
    processo.once('error', erro => rejeitar(new Error(`Não foi possível executar "${comando}": ${erro.message}`)));
    processo.once('close', codigo => codigo === 0
      ? resolver(saida)
      : rejeitar(new Error(`"${comando} ${argumentos[0]}" falhou:\n${saida.slice(-4000)}`)));
  });
}

/** Executa mostrando a saída na tela e devolve o código de saída. */
function acompanhar(comando, argumentos, opcoes) {
  return new Promise((resolver, rejeitar) => {
    const processo = iniciar(comando, argumentos, { ...opcoes, stdio: 'inherit' });
    processo.once('error', rejeitar);
    processo.once('close', codigo => resolver(codigo ?? 1));
  });
}

function removerContainer(nome) {
  // O "kill" evita os 10 segundos que o "rm" espera pelo encerramento normal
  spawnSync(motor, ['kill', nome], { stdio: 'ignore' });
  spawnSync(motor, ['rm', '--force', '--volumes', nome], { stdio: 'ignore' });
}

function limpar() {
  for (const processo of filhos) processo.kill();
  if (motor) removerContainer(container);
  rmSync(temporaria, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

function segundos(inicio) {
  return `${Math.round((Date.now() - inicio) / 1000)} s`;
}
