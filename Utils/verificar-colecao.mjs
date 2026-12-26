import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const arquivo = process.argv[2];
if (!arquivo) {
  console.error('Uso: node Utils/verificar-colecao.mjs caminho/para/swagger.json');
  process.exit(2);
}

const ler = caminho => JSON.parse(readFileSync(caminho, 'utf8'));
const api = ler(arquivo);
const colecao = ler(new URL('./EntregaSeguraCollection.postman_collection.json', import.meta.url));
const variaveis = new Set(colecao.variable.map(v => v.key));
const operacoes = new Map();
const cobertas = new Set();
const nomes = new Set();

// Os nomes de parâmetros podem diferir. A posição deles precisa coincidir.
for (const [rota, metodos] of Object.entries(api.paths)) {
  for (const [metodo, contrato] of Object.entries(metodos)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(metodo)) continue;
    operacoes.set(metodo.toUpperCase() + ' ' + rota.replace(/\{[^}]+\}/g, '{}'), contrato);
  }
}

function conferirCorpo(valor, esquema, campo) {
  assert(esquema, 'Campo fora do contrato em ' + campo);
  if (esquema.$ref) esquema = api.components.schemas[esquema.$ref.split('/').at(-1)];
  if (valor === null && esquema.nullable) return;
  if (esquema.type === 'integer') assert(Number.isInteger(valor), campo);
  else assert(valor !== null && typeof valor === esquema.type, campo);
  if (esquema.enum) assert(esquema.enum.includes(valor), campo);
  if (esquema.type === 'object') {
    for (const chave of esquema.required ?? []) assert(Object.hasOwn(valor, chave), campo + '.' + chave);
    for (const [chave, dado] of Object.entries(valor)) {
      conferirCorpo(dado, esquema.properties[chave], campo + '.' + chave);
    }
  }
}

function verificar({ name, item, request, event = [] }) {
  if (item) return item.forEach(verificar);
  assert(!nomes.has(name), 'Nome repetido em ' + name);
  nomes.add(name);
  for (const [, chave] of JSON.stringify(request).matchAll(/\{\{(\w+)\}\}/g)) {
    assert(variaveis.has(chave), 'Variável ausente em ' + name + ' — ' + chave);
  }
  const { method, url, body } = request;
  const rota = '/api/' + url.path.join('/').replace(/\{\{\w+\}\}/g, '{}');
  const chave = method + ' ' + rota;
  const contrato = operacoes.get(chave);
  assert(contrato, 'Operação desconhecida ' + chave);
  cobertas.add(chave);
  const parametros = (contrato.parameters ?? []).filter(p => p.in === 'query');
  for (const { key } of url.query ?? []) {
    assert(parametros.some(p => p.name.toLowerCase() === key.toLowerCase()), name + ' — ' + key);
  }
  for (const { script } of event) new Script(script.exec.join('\n'), { filename: name });
  const tipos = contrato.requestBody?.content;
  assert.equal(Boolean(body), Boolean(tipos), name);
  if (body?.mode === 'raw') {
    // Simula IDs numéricos sem ler credenciais ou enviar requisições.
    const exemplo = JSON.parse(body.raw.replace(/\{\{\w+Id\}\}/g, '1'));
    conferirCorpo(exemplo, tipos['application/json']?.schema, name);
  } else if (body) {
    assert.equal(body.mode, 'formdata', name);
    for (const parte of body.formdata) {
      const campo = tipos['multipart/form-data'].schema.properties[parte.key];
      assert(parte.type === 'file' && campo?.format === 'binary', name);
    }
  }
}

colecao.item.forEach(verificar);
const faltantes = [...operacoes.keys()].filter(chave => !cobertas.has(chave));
assert.deepEqual(faltantes, [], 'Operações ausentes da coleção');
console.log(`${nomes.size} exemplos conferidos para ${cobertas.size} operações da API.`);
