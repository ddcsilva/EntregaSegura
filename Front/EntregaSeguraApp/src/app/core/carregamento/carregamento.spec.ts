import { Carregamento } from './carregamento';

describe('CarregamentoService', () => {
  it('continua ativo até a última requisição terminar', () => {
    const carregamento = new Carregamento();
    const estados: boolean[] = [];
    carregamento.ativo$.subscribe(ativo => estados.push(ativo));

    carregamento.iniciar();
    carregamento.iniciar();
    carregamento.concluir();
    expect(estados).toEqual([false, true]);

    carregamento.concluir();
    expect(estados).toEqual([false, true, false]);
  });
});
