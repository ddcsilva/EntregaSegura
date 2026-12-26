export interface PartesDaUnidade {
  numero: string;
  bloco: string;
  andar: string;
}

/** Separa a descrição que a API envia, como "Unidade 5, Bloco 1, 2º andar". Nulo se vier em outro formato. */
export function lerUnidade(descricao: string): PartesDaUnidade | null {
  const partes = /^Unidade (\d+), Bloco (\d+), (\d+)º andar$/.exec(descricao);
  return partes && { numero: partes[1], bloco: `Bloco ${partes[2]}`, andar: `${partes[3]}º andar` };
}

export function numeroDoBloco(descricao: string): number | null {
  const partes = lerUnidade(descricao);
  return partes ? Number(partes.bloco.replace('Bloco ', '')) : null;
}

export function imagemDoBloco(descricao: string): string {
  return (numeroDoBloco(descricao) ?? 1) % 2 ? 'assets/bloco-azul.svg' : 'assets/bloco-verde.svg';
}
