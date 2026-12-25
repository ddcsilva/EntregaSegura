import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FieldTree, form, SchemaPathTree } from '@angular/forms/signals';
import { obterMensagemDeErro } from '@app/shared/formulario/mensagem-de-erro';
import { cnpjValido, cpfValido, senhaForte, telefoneValido } from './documentos';
import { cpf, inteiroEntre, naoFutura, obrigatorio, textoObrigatorio } from './regras';

describe('Documentos', () => {
  const conferir = (valido: (texto: string) => boolean, bons: string[], ruins: string[]) => {
    bons.forEach(texto => expect(valido(texto), texto).toBe(true));
    ruins.forEach(texto => expect(valido(texto), texto).toBe(false));
  };

  it('CPF: confere os dígitos e recusa sequências repetidas', () => {
    conferir(cpfValido, ['52998224725', '529.982.247-25'], ['52998224724', '11111111111', '5299822472', '']);
  });

  it('CNPJ: aceita o numérico e o alfanumérico', () => {
    conferir(
      cnpjValido,
      ['11222333000181', '12.ABC.345/01DE-35', '12abc34501de35'],
      ['11222333000180', '12ABC34501DE36', '00000000000000', '1122233300018']
    );
  });

  it('telefone: exige DDD e número completo', () => {
    conferir(telefoneValido, ['1133334444', '11999998888'], ['33334444', '0133334444', '119999']);
  });

  it('senha: exige todos os tipos de caractere', () => {
    conferir(senhaForte, ['Senha@123'], ['Se@1', 'senha@123', 'SENHA@123', 'Senha@abc', 'Senha1234']);
  });
});

describe('Regras dos campos', () => {
  /** Mensagem exibida para cada valor, na ordem. */
  function mensagens<T>(valores: T[], regra: (campos: SchemaPathTree<{ campo: T }>) => void): string[] {
    const modelo = signal({ campo: valores[0] });
    const formulario = TestBed.runInInjectionContext(() => form(modelo, regra)) as FieldTree<{ campo: T }>;

    return valores.map(campo => {
      modelo.set({ campo });
      return obterMensagemDeErro((formulario as unknown as { campo: FieldTree<unknown> }).campo);
    });
  }

  it('número inteiro: inclui os limites e recusa vazio e decimais', () => {
    expect(mensagens<number | null>([1, 10, null, 0, 11, 1.5], ({ campo }) => inteiroEntre(campo, 1, 10))).toEqual([
      '',
      '',
      'Este campo é obrigatório.',
      'O valor mínimo é 1.',
      'O valor máximo é 10.',
      'Informe um número inteiro.'
    ]);
  });

  it('texto: exige de 2 caracteres até o máximo', () => {
    expect(mensagens(['ab', '', 'a', 'abcdef'], ({ campo }) => textoObrigatorio(campo, 5))).toEqual([
      '',
      'Este campo é obrigatório.',
      'Informe pelo menos 2 caracteres.',
      'Informe no máximo 5 caracteres.'
    ]);
  });

  it('data: aceita hoje e recusa amanhã', () => {
    const agora = new Date();
    const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
    const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());

    expect(mensagens<Date | null>([hoje, amanha, null], ({ campo }) => naoFutura(campo))).toEqual([
      '',
      'A data não pode ser futura.',
      ''
    ]);
  });

  it('documento: só confere o que foi preenchido, e a obrigatoriedade é uma regra à parte', () => {
    expect(mensagens(['', '52998224724', '52998224725'], ({ campo }) => cpf(campo))).toEqual([
      '',
      'O CPF informado é inválido.',
      ''
    ]);
    expect(mensagens([''], ({ campo }) => obrigatorio(campo))).toEqual(['Este campo é obrigatório.']);
  });
});
