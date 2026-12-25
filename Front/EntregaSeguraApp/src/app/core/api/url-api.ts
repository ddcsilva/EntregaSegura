import { environment } from '@environments/environment';

export const URL_API = `${environment.urlBaseApi}/api`;

/** Endereço de um arquivo servido pela API, como a foto do usuário. */
export function obterUrlDoArquivo(caminhoRelativo: string): string {
  return `${environment.urlBaseApi}/${caminhoRelativo}`;
}
