import { CarregamentoService } from './carregamento.service';

describe('CarregamentoService', () => {
  it('continua ativo até a última requisição terminar', () => {
    const carregamento = new CarregamentoService();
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
