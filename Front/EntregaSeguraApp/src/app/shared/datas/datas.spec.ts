import { TestBed } from '@angular/core/testing';
import { DataBrasileiraAdapter } from './data-brasileira-adapter';
import { deDataIso, hoje, paraDataIso } from './datas';

describe('Datas', () => {
  it('usa a data local, sem mudar de dia à noite', () => {
    expect(paraDataIso(new Date(2026, 7, 5, 23, 59))).toBe('2026-08-05');
    expect(paraDataIso(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01');
  });

  it('mantém o mesmo dia ao ler e gravar várias vezes', () => {
    let texto = '2026-03-01';
    for (let i = 0; i < 5; i++) texto = paraDataIso(deDataIso(texto)!);

    expect(texto).toBe('2026-03-01');
  });

  it('recusa datas que não existem e textos que não são datas', () => {
    ['2026-02-31', '', '05/08/2026'].forEach(texto => expect(deDataIso(texto), texto).toBeNull());
  });

  it('hoje não tem horário', () => {
    expect([hoje().getHours(), hoje().getMinutes(), hoje().getMilliseconds()]).toEqual([0, 0, 0]);
  });

  describe('digitadas no calendário', () => {
    let adaptador: DataBrasileiraAdapter;

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [DataBrasileiraAdapter] });
      adaptador = TestBed.inject(DataBrasileiraAdapter);
    });

    it('são lidas como dia/mês/ano', () => {
      expect(paraDataIso(adaptador.parse('10/08/2026')!)).toBe('2026-08-10');
    });

    it('são inválidas quando não existem ou estão incompletas', () => {
      ['31/02/2026', '10/08', 'abc'].forEach(texto => expect(adaptador.isValid(adaptador.parse(texto)!)).toBe(false));
    });

    it('ficam nulas quando o campo está vazio', () => {
      expect(adaptador.parse('')).toBeNull();
    });
  });
});
