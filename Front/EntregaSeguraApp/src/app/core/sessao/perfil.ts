export enum Perfil {
  Administrador = 'Administrador',
  Sindico = 'Sindico',
  Funcionario = 'Funcionario',
  Morador = 'Morador'
}

/** A API usa os nomes sem acento; estes são os exibidos. */
export const NOME_DO_PERFIL: Record<Perfil, string> = {
  [Perfil.Administrador]: 'Administrador',
  [Perfil.Sindico]: 'Síndico',
  [Perfil.Funcionario]: 'Funcionário',
  [Perfil.Morador]: 'Morador'
};
