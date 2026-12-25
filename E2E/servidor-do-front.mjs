import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { extname, join, normalize } from 'node:path';

const TIPOS = {
  '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.js': 'text/javascript',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
};

/** Serve o build de produção e repassa /api e /Resources para a API, como faria um proxy reverso. */
export function servirFront(pasta, enderecoDaApi) {
  const servidor = http.createServer((requisicao, resposta) => {
    const repassar = /^\/(api|Resources)\//.test(requisicao.url);
    return repassar ? repassarParaApi(requisicao, resposta, enderecoDaApi) : servirArquivo(requisicao, resposta, pasta);
  });

  return new Promise((resolver, rejeitar) => {
    servidor.once('error', rejeitar);
    servidor.listen(0, '127.0.0.1', () => resolver({ servidor, endereco: `http://127.0.0.1:${servidor.address().port}` }));
  });
}

function repassarParaApi(requisicao, resposta, enderecoDaApi) {
  const { method, headers } = requisicao;
  const chamada = http.request(new URL(requisicao.url, enderecoDaApi), { method, headers }, retorno => {
    resposta.writeHead(retorno.statusCode, retorno.headers);
    retorno.pipe(resposta);
  });

  chamada.on('error', () => resposta.writeHead(502).end());
  requisicao.pipe(chamada);
}

async function servirArquivo(requisicao, resposta, pasta) {
  const caminho = normalize(new URL(requisicao.url, 'http://localhost').pathname);
  // Endereços sem extensão são rotas do Angular
  const arquivo = extname(caminho) ? caminho : 'index.html';

  try {
    const conteudo = await readFile(join(pasta, arquivo));
    resposta.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] ?? 'application/octet-stream' }).end(conteudo);
  } catch {
    resposta.writeHead(404).end();
  }
}
