import { normalizarTexto } from './texto';

describe('normalizarTexto', () => {
  it('ignora acentos, maiúsculas e espaços nas pontas', () => {
    expect(normalizarTexto('  São José ')).toBe('sao jose');
    expect(normalizarTexto(null)).toBe('');
  });
});
