import { StatusDaEntrega } from './status-da-entrega';

export interface Entrega {
  id: number;
  descricao: string;
  /** Data sem horário, no formato aaaa-mm-dd. */
  dataRecebimento: string;
  /** Data e hora do registro em UTC. */
  dataHoraRegistro: string;
  /** Data e hora da última notificação em UTC. */
  dataNotificacao: string | null;
  /** Data e hora da retirada em UTC. */
  dataRetirada: string | null;
  observacoes: string | null;
  notificarAoCriar?: boolean;
  notificacaoEnviada?: boolean | null;
  status: StatusDaEntrega;
  condominioId: number;
  nomeCondominio: string;
  transportadoraId: number;
  nomeTransportadora: string;
  moradorId: number;
  nomeMorador: string;
  emailMorador: string;
  funcionarioId: number;
  nomeFuncionario: string;
  descricaoUnidade: string;
  /** Visível apenas para o morador destinatário. */
  codigoRetirada: string | null;
  retiradoPor: string | null;
  funcionarioRetiradaId: number | null;
  nomeFuncionarioRetirada: string | null;
}

export interface ConfirmarRetiradaDados {
  retiradoPor?: string;
  codigoRetirada?: string;
}
