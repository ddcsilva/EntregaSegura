import { StatusDaEntrega } from './status-da-entrega';

export interface AvisoEntrega {
  tipo: 'Inicial' | 'Reenvio' | 'Lembrete';
  instante: string;
  enviado: boolean | null;
}

export interface Entrega {
  atrasada?: boolean;
  autorizada?: boolean;
  validade?: string;
  autorizacoes?: { id: number; nome: string; externa: boolean; enviada: boolean; expiraEm: string }[];
  unidadeOrigemId?: number;
  blocoOrigem?: number;
  condominioOrigem?: string;
  documentoConferido?: boolean;
  motivoSemCodigo?: string;
  correcoes?: string[];
  diasParaAtraso: number;
  previsaoLembrete: string | null;
  ultimoAviso: AvisoEntrega | null;
  historicoAvisos: AvisoEntrega[] | null;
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
  destinatarioId?: number;
  autorizacaoId?: number;
  documentoConferido?: boolean;
  motivoSemCodigo?: string;
  codigoRetirada?: string;
}

export interface PaginaEntregas {
  itens: Entrega[];
  total: number;
  totais: Record<string, number>;
}
export interface ResumoEntregas {
  locais: {
    condominio: number | null;
    bloco: number | null;
    recebidas: number;
    notificadas: number;
    atrasadas: number;
  }[];
  retiradasHoje: number;
  recebimentos: { data: string; total: number }[];
}

export type Tiquete = Pick<
  Entrega,
  | 'id'
  | 'descricao'
  | 'nomeCondominio'
  | 'condominioId'
  | 'nomeTransportadora'
  | 'observacoes'
  | 'status'
  | 'dataRecebimento'
  | 'dataRetirada'
  | 'atrasada'
  | 'autorizada'
  | 'validade'
  | 'autorizacoes'
  | 'codigoRetirada'
>;
