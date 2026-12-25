const DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Converte para aaaa-mm-dd usando a data local. `toISOString` usaria UTC e, à noite,
 * devolveria o dia seguinte.
 */
export function paraDataIso(data: Date): string {
  const ano = String(data.getFullYear()).padStart(4, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

/** Converte aaaa-mm-dd para a meia-noite local. `new Date(texto)` usaria UTC e voltaria um dia no Brasil. */
export function deDataIso(texto: string): Date | null {
  const partes = DATA_ISO.exec(texto);
  return partes ? criarData(+partes[1], +partes[2], +partes[3]) : null;
}

/** @returns Nulo se a data não existir, como 31/02. */
export function criarData(ano: number, mes: number, dia: number): Date | null {
  const data = new Date(ano, mes - 1, dia);
  return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia ? data : null;
}

/** A data de hoje, sem o horário. */
export function hoje(): Date {
  const agora = new Date();
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
}
