export interface Condominio {
  id: number;
  nome: string;
  cnpj: string;
  telefone: string;
  email: string;
  logradouro: string;
  numero: number;
  cep: string;
  bairro: string;
  cidade: string;
  estado: string;
  unidadesCadastradas?: number | null;
  quantidadeBlocos: number;
  diasParaAtraso: number;
  horasParaLembrete: number;
  /** Andares por bloco. */
  quantidadeAndares: number;
  /** Unidades por andar. */
  quantidadeUnidades: number;
}
