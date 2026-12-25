/** Item do menu "Mais ações" de uma linha. Leva a uma página ou executa algo. */
export interface OpcaoDaLinha {
  texto: string;
  icone: string;
  rota?: string;
  executar?: () => void;
  perigosa?: boolean;
}
