import { lerToken } from './ler-token';

describe('lerToken', () => {
  it('lê nomes com acentos', () => {
    // {"Nome":"João Conceição"}, como a API o gera: UTF-8 em base64url
    expect(lerToken('eyJhbGciOiJIUzI1NiJ9.eyJOb21lIjoiSm_Do28gQ29uY2Vpw6fDo28ifQ.assinatura')).toEqual({ Nome: 'João Conceição' });
  });

  it('devolve nulo quando o conteúdo não é um token', () => {
    ['', 'abc', 'a.b.c', 'a.!!.c'].forEach(texto => expect(lerToken(texto)).withContext(texto).toBeNull());
  });
});
