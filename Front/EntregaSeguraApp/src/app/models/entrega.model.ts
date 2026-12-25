import { StatusEntrega } from './enums/status-entrega.enum';

export interface Entrega {
  id: number;
  descricao: string;
  /** Data sem horário, no formato aaaa-mm-dd. */
  dataRecebimento: string;
  /** Data e hora em UTC. */
  dataRetirada: string | null;
  status: StatusEntrega;
  transportadoraId: number;
  nomeTransportadora: string;
  moradorId: number;
  nomeMorador: string;
  emailMorador: string;
  funcionarioId: number;
  nomeFuncionario: string;
  descricaoUnidade: string;
}
