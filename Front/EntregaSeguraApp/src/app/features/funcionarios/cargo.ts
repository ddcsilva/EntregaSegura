export enum Cargo {
  Sindico = 'Sindico',
  Porteiro = 'Porteiro',
  Zelador = 'Zelador'
}

/** A API usa os nomes sem acento; estes são os exibidos. */
export const NOME_DO_CARGO: Record<Cargo, string> = {
  [Cargo.Sindico]: 'Síndico',
  [Cargo.Porteiro]: 'Porteiro',
  [Cargo.Zelador]: 'Zelador'
};
