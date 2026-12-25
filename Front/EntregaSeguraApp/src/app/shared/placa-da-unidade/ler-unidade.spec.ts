import { lerUnidade } from './ler-unidade';

describe('lerUnidade', () => {
  it('separa número, bloco e andar', () => {
    expect(lerUnidade('Unidade 12, Bloco 3, 10º andar')).toEqual({
      numero: '12',
      bloco: 'Bloco 3',
      andar: '10º andar'
    });
  });

  it.each(['', 'Unidade 12', 'Casa 4, Quadra B', 'Unidade 12, Bloco 3, 10º andar, fundos'])(
    'não adivinha as partes de "%s"',
    descricao => expect(lerUnidade(descricao)).toBeNull()
  );
});
