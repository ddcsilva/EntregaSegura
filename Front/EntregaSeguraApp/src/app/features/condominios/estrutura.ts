import { contar } from '@app/shared/texto';
import { Condominio } from './condominio.model';

export type EstruturaDoCondominio = Pick<Condominio, 'quantidadeBlocos' | 'quantidadeAndares' | 'quantidadeUnidades'>;

/** Como "240 unidades: 2 blocos, com 10 andares cada e 12 unidades por andar". */
export function descreverEstrutura(estrutura: EstruturaDoCondominio): string {
  const { quantidadeBlocos: blocos, quantidadeAndares: andares, quantidadeUnidades: unidades } = estrutura;

  return (
    `${contar(blocos * andares * unidades, 'unidade', 'unidades')}: ${contar(blocos, 'bloco', 'blocos')}, ` +
    `com ${contar(andares, 'andar', 'andares')}${blocos > 1 ? ' cada' : ''} e ${contar(unidades, 'unidade', 'unidades')} por andar.`
  );
}
