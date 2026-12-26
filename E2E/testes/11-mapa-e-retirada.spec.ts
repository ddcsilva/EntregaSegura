import { LOGINS, SENHA_DE_DEMONSTRACAO, criarCnpj } from '../apoio/dados';
import { expect, test } from '../apoio/teste';

test('8.000 posições carregam apenas as 400 portas do bloco aberto',async({tela})=>{
 await tela.entrarNoSistema(LOGINS.administrador,SENHA_DE_DEMONSTRACAO);
 const id=await tela.page.evaluate(async cnpj=>{
  const headers={'Authorization':'Bearer '+localStorage.getItem('token'),'Content-Type':'application/json'};
  const base=await (await fetch('/api/condominios/1',{headers})).json();
  const resposta=await fetch('/api/condominios',{method:'POST',headers,body:JSON.stringify({...base,id:0,cnpj,nome:'Escala 8000',email:'escala@example.org',quantidadeBlocos:20,quantidadeAndares:40,quantidadeUnidades:10})});
  if(!resposta.ok)throw Error(await resposta.text());
  const {id}=await resposta.json();
  const lote=await fetch('/api/unidades/adicionar-em-massa',{method:'POST',headers,body:JSON.stringify({condominioId:id,quantidadeBlocos:20,quantidadeAndaresPorBloco:40,quantidadeUnidadesPorAndar:10})});
  if(!lote.ok)throw Error(await lote.text());
  return id;
 },criarCnpj('123423459999'));
 const pedidos:string[]=[];
 tela.page.on('request',r=>{if(r.url().includes('/api/'))pedidos.push(r.url())});
 const dados=tela.page.waitForResponse(r=>r.url().includes('/api/condominios/')&&r.url().endsWith('/mapa?bloco=20'));
 await tela.ir('/condominios/'+id+'/mapa?bloco=20');
 const mapa=await (await dados).json();
 expect(mapa.blocos).toHaveLength(20);
 expect(mapa.portas).toHaveLength(400);
 expect(JSON.stringify(mapa)).not.toMatch(/telefone|email|historico|codigoRetirada/i);
 expect(pedidos.filter(p=>/\/(unidades|moradores|entregas|mapa\/)/.test(p))).toEqual([]);
 await expect(tela.page.locator('.porta')).toHaveCount(400);
});

test('duas confirmações concorrentes registram uma única retirada',async({tela})=>{
 await tela.entrarNoSistema(LOGINS.funcionario,SENHA_DE_DEMONSTRACAO);
 const respostas=await tela.page.evaluate(async()=>{
  const headers={'Authorization':'Bearer '+localStorage.getItem('token'),'Content-Type':'application/json'};
  const resposta=await fetch('/api/entregas',{method:'POST',headers,body:JSON.stringify({moradorId:1,transportadoraId:1,descricao:'Concorrência'})});
  if(!resposta.ok)throw Error(await resposta.text());
  const {id}=await resposta.json();
  const baixa=()=>fetch('/api/entregas/confirmar-retirada/'+id,{method:'PUT',headers,body:JSON.stringify({documentoConferido:true,motivoSemCodigo:'Sem celular'})});
  return (await Promise.all([baixa(),baixa()])).map(r=>r.status).sort();
 });
 expect(respostas).toEqual([204,409]);
});

test('o titular pode cancelar a revogação e invalidar a janela já aberta da portaria',async({tela,abrirSessao})=>{
 const porteiro=await abrirSessao();
 await porteiro.entrarNoSistema(LOGINS.funcionario,SENHA_DE_DEMONSTRACAO);
 const id=await porteiro.page.evaluate(async()=>{
  const r=await fetch('/api/entregas',{method:'POST',headers:{'Authorization':'Bearer '+localStorage.getItem('token'),'Content-Type':'application/json'},body:JSON.stringify({moradorId:1,transportadoraId:1,descricao:'Teste de revogação'})});
  return (await r.json()).id;
 });
 await porteiro.ir('/entregas/'+id);
 await tela.entrarNoSistema(LOGINS.morador,SENHA_DE_DEMONSTRACAO);
 await tela.ir('/entregas/'+id);
 await tela.botao('Autorizar retirada').click();
 await tela.preencher({'E-mail da conta do morador':'morador2@exemplo.com.br'});
 await tela.botao('Enviar convite').click();
 await tela.deveAvisar('Convite enviado.');
 await tela.botao('Revogar').click();
 await tela.confirmar('Cancelar');
 await expect(tela.botao('Revogar')).toBeVisible();
 const outro=await abrirSessao();
 await outro.entrarNoSistema('morador2@exemplo.com.br',SENHA_DE_DEMONSTRACAO);
 await outro.ir('/entregas/'+id);
 await outro.botao('Mostrar código').click();
 const pin=await outro.page.locator('app-tiquete-de-retirada .codigo').innerText();
 await porteiro.botao('Confirmar retirada').click();
 await porteiro.page.getByRole('combobox',{name:'Retirado por'}).click();
 await porteiro.page.getByRole('option',{name:/Paulo Lima/}).click();
 await porteiro.preencher({'Código de retirada':pin});
 await expect(porteiro.page.getByRole('dialog').getByRole('button',{name:'Confirmar retirada'})).toBeDisabled();
 await porteiro.page.getByRole('checkbox',{name:'Conferi o documento com foto'}).check();
 await tela.botao('Revogar').click();
 await tela.confirmar('Revogar');
 await tela.deveAvisar('Autorização revogada.');
 await porteiro.confirmar('Confirmar retirada');
 await porteiro.deveAvisar('Confira a autorização');
 expect(await outro.chamarApi('GET','/api/entregas/'+id)).toBe(404);
});
