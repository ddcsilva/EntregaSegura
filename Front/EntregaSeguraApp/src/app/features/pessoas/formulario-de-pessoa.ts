import { inject } from '@angular/core';
import { SchemaPathTree } from '@angular/forms/signals';
import { Avisos } from '@app/core/avisos/avisos';
import { cpf, email, obrigatorio, telefone, textoObrigatorio } from '@app/shared/validacao/regras';
import { CadastroDePessoa, Pessoa } from './pessoa.model';

export const PESSOA_VAZIA: Pessoa = { nome: '', cpf: '', telefone: '', email: '' };

export function regrasDePessoa(campos: SchemaPathTree<Pessoa>): void {
  textoObrigatorio(campos.nome, 100);
  obrigatorio(campos.cpf);
  cpf(campos.cpf);
  obrigatorio(campos.telefone);
  telefone(campos.telefone);
  obrigatorio(campos.email);
  email(campos.email);
}

/** O cadastro é salvo mesmo que o e-mail com a senha provisória falhe. Chame em um contexto de injeção. */
export function avisarAcessoNaoEnviado(): (salvo: CadastroDePessoa) => void {
  const avisos = inject(Avisos);

  return salvo => {
    if (salvo.acessoEnviado !== false) return;

    avisos.aviso(
      'O registro foi salvo, mas não foi possível enviar o e-mail com os dados de acesso. Abra o cadastro e use "Reenviar acesso".'
    );
  };
}
