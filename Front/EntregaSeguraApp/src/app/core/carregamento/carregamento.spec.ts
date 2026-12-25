import { Carregamento } from './carregamento';

describe('Carregamento', () => {
  it('continua ativo até a última requisição terminar', () => {
    const carregamento = new Carregamento();
    expect(carregamento.ativo()).toBe(false);

    carregamento.iniciar();
    carregamento.iniciar();
    carregamento.concluir();
    expect(carregamento.ativo()).toBe(true);

    carregamento.concluir();
    expect(carregamento.ativo()).toBe(false);
  });
});
