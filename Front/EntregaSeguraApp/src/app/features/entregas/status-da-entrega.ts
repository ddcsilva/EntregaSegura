import { TomDeBadge } from '@app/shared/badge-status/badge-status';
import { deDataIso, hoje } from '@app/shared/datas/datas';

export enum StatusDaEntrega {
  Recebida = 'Recebida',
  Notificada = 'Notificada',
  Retirada = 'Retirada'
}

export const BADGE_STATUS_ENTREGA: Record<StatusDaEntrega, { tom: TomDeBadge; icone: string }> = {
  [StatusDaEntrega.Recebida]: { tom: 'neutro', icone: 'inventory_2' },
  [StatusDaEntrega.Notificada]: { tom: 'notificada', icone: 'mark_email_read' },
  [StatusDaEntrega.Retirada]: { tom: 'retirada', icone: 'task_alt' }
};

/** Dias na portaria a partir dos quais uma entrega pendente é destacada. */
const DIAS_PARA_ATRASO = 3;

export function diasAguardando(dataRecebimento: string): number {
  const inicio = deDataIso(dataRecebimento);
  if (!inicio) return 0;
  // Arredonda porque um dia de mudança de horário não tem 24 horas
  return Math.max(0, Math.round((hoje().getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)));
}

export function estaAtrasada(entrega: { status: StatusDaEntrega; dataRecebimento: string }): boolean {
  return entrega.status !== StatusDaEntrega.Retirada && diasAguardando(entrega.dataRecebimento) >= DIAS_PARA_ATRASO;
}

export function textoTempoEspera(dataRecebimento: string): string {
  const dias = diasAguardando(dataRecebimento);
  if (dias === 0) return 'Chegou hoje';
  if (dias === 1) return 'Há 1 dia';
  return `Há ${dias} dias`;
}
