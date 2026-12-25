import { formatarCnpj, formatarData, formatarTelefone } from './formatar';

describe('formatar', () => {
  it('CNPJ numérico e com letras', () => {
    expect(formatarCnpj('11222333000181')).toBe('11.222.333/0001-81');
    expect(formatarCnpj('12ABC34501DE35')).toBe('12.ABC.345/01DE-35');
  });

  it('telefone fixo e celular', () => {
    expect(formatarTelefone('1133334444')).toBe('(11) 3333-4444');
    expect(formatarTelefone('11999998888')).toBe('(11) 99999-8888');
  });

  it('valores vazios', () => {
    for (const valor of [null, '']) {
      expect(formatarCnpj(valor)).toBe('');
      expect(formatarTelefone(valor)).toBe('');
    }
  });

  it('data', () => {
    expect(formatarData('2026-08-05')).toBe('05/08/2026');
  });
});
