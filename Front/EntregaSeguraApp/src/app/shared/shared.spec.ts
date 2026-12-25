import { FormControl, FormGroup } from '@angular/forms';
import { NativeDateAdapter } from '@angular/material/core';
import { TestBed } from '@angular/core/testing';
import { DataBrasileiraAdapter } from '@app/shared/datas/data-brasileira-adapter';
import { deDataIso, paraDataIso } from '@app/shared/datas/datas';
import { FormatarCnpj } from '@app/shared/formatacao/formatar-cnpj';
import { FormatarTelefone } from '@app/shared/formatacao/formatar-telefone';
import { normalizarTexto } from './texto';
import { ValidadorCampos } from '@app/shared/formulario/validador-campos';

describe('Pipes', () => {
  it('formata CNPJ numérico e com letras', () => {
    const pipe = new FormatarCnpj();
    expect(pipe.transform('11222333000181')).toBe('11.222.333/0001-81');
    expect(pipe.transform('12ABC34501DE35')).toBe('12.ABC.345/01DE-35');
  });

  it('formata telefone fixo e celular', () => {
    const pipe = new FormatarTelefone();
    expect(pipe.transform('1133334444')).toBe('(11) 3333-4444');
    expect(pipe.transform('11999998888')).toBe('(11) 99999-8888');
  });

  it('aceita valores vazios', () => {
    [null, undefined, ''].forEach(valor => {
      expect(new FormatarCnpj().transform(valor)).toBe('');
      expect(new FormatarTelefone().transform(valor)).toBe('');
    });
  });
});

describe('Datas', () => {
  it('usa a data local, sem mudar de dia à noite', () => {
    expect(paraDataIso(new Date(2026, 7, 5, 23, 59))).toBe('2026-08-05');
    expect(paraDataIso(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01');
  });

  it('mantém o mesmo dia ao ler e gravar várias vezes', () => {
    let texto: string | null = '2026-03-01';
    for (let i = 0; i < 5; i++) texto = paraDataIso(deDataIso(texto!));

    expect(texto).toBe('2026-03-01');
  });

  it('aceita texto já convertido e valores vazios', () => {
    expect(paraDataIso('2026-08-05')).toBe('2026-08-05');
    [null, undefined, ''].forEach(valor => expect(paraDataIso(valor)).toBeNull());
  });

  it('recusa datas que não existem', () => {
    expect(deDataIso('2026-02-31')).toBeNull();
  });

  describe('digitadas no calendário', () => {
    let adaptador: NativeDateAdapter;

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [DataBrasileiraAdapter] });
      adaptador = TestBed.inject(DataBrasileiraAdapter);
    });

    it('são lidas como dia/mês/ano', () => {
      expect(paraDataIso(adaptador.parse('10/08/2026'))).toBe('2026-08-10');
    });

    it('são inválidas quando não existem ou estão incompletas', () => {
      ['31/02/2026', '10/08', 'abc'].forEach(texto => expect(adaptador.isValid(adaptador.parse(texto)!)).toBe(false));
    });

    it('ficam nulas quando o campo está vazio', () => {
      expect(adaptador.parse('')).toBeNull();
    });
  });
});

describe('ValidadorCampos', () => {
  it('CPF: confere os dígitos e recusa sequências repetidas', () => {
    ['52998224725', '529.982.247-25', '', null].forEach(cpf =>
      expect(ValidadorCampos.cpf(new FormControl(cpf))).toBeNull()
    );
    ['52998224724', '11111111111', '5299822472'].forEach(cpf =>
      expect(ValidadorCampos.cpf(new FormControl(cpf))).toEqual({
        cpfInvalido: true
      })
    );
  });

  it('CNPJ: aceita o numérico e o alfanumérico', () => {
    ['11222333000181', '12.ABC.345/01DE-35', '12abc34501de35', ''].forEach(cnpj =>
      expect(ValidadorCampos.cnpj(new FormControl(cnpj))).toBeNull()
    );
    ['11222333000180', '12ABC34501DE36', '00000000000000', '1122233300018'].forEach(cnpj =>
      expect(ValidadorCampos.cnpj(new FormControl(cnpj))).toEqual({
        cnpjInvalido: true
      })
    );
  });

  it('telefone: exige DDD e número completo', () => {
    ['1133334444', '11999998888', ''].forEach(telefone =>
      expect(ValidadorCampos.telefone(new FormControl(telefone))).toBeNull()
    );
    ['33334444', '0133334444', '119999'].forEach(telefone =>
      expect(ValidadorCampos.telefone(new FormControl(telefone))).toEqual({
        telefoneInvalido: true
      })
    );
  });

  it('inteiroEntre: inclui os limites e recusa decimais', () => {
    const validar = (valor: unknown) => ValidadorCampos.inteiroEntre(1, 10)(new FormControl(valor));

    [1, 10, '', null].forEach(valor => expect(validar(valor)).toBeNull());
    expect(validar(0)).toEqual({ min: { min: 1 } });
    expect(validar(11)).toEqual({ max: { max: 10 } });
    expect(validar(1.5)).toEqual({ naoInteiro: true });
  });

  it('senhaForte: exige todos os tipos de caractere', () => {
    expect(ValidadorCampos.senhaForte(new FormControl('Senha@123'))).toBeNull();
    ['Se@1', 'senha@123', 'SENHA@123', 'Senha@abc', 'Senha1234'].forEach(senha =>
      expect(ValidadorCampos.senhaForte(new FormControl(senha))).toEqual({
        senhaFraca: true
      })
    );
  });

  it('igualA: compara com o outro campo', () => {
    const grupo = new FormGroup({
      senha: new FormControl('Senha@123'),
      confirmacao: new FormControl('Senha@124', ValidadorCampos.igualA('senha'))
    });

    grupo.controls.confirmacao.updateValueAndValidity();
    expect(grupo.controls.confirmacao.errors).toEqual({ diferente: true });

    grupo.controls.confirmacao.setValue('Senha@123');
    expect(grupo.controls.confirmacao.errors).toBeNull();
  });
});

describe('normalizarTexto', () => {
  it('ignora acentos, maiúsculas e espaços nas pontas', () => {
    expect(normalizarTexto('  São José ')).toBe('sao jose');
    expect(normalizarTexto(null)).toBe('');
  });
});
