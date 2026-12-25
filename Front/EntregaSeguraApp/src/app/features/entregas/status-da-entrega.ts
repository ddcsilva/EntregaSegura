import { TomDeBadge } from '@app/shared/badge-status/badge-status';
import { deDataIso, hoje } from '@app/shared/datas/datas';

export enum StatusDaEntrega {
  Recebida = 'Recebida',
  Notificada = 'Notificada',
  Retirada = 'Retirada'
}

export const BADGE_STATUS_ENTREGA: Record<StatusDaEntrega, { tom: TomDeBadge; icone: string }> = {
  [StatusDaEntrega.Recebida]: { tom: 'recebida', icone: 'inventory_2' },
  [StatusDaEntrega.Notificada]: { tom: 'notificada', icone: 'mark_email_read' },
  [StatusDaEntrega.Retirada]: { tom: 'retirada', icone: 'task_alt' }
};

export function diasAguardando(dataRecebimento: string): number {
  const inicio = deDataIso(dataRecebimento);
  if (!inicio) return 0;
  const atual = hoje();
  const diferenca = Math.floor((atual.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diferenca);
}

export function textoTempoEspera(dataRecebimento: string): string {
  const dias = diasAguardando(dataRecebimento);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Há 1 dia';
  return `Há ${dias} dias`;
}
