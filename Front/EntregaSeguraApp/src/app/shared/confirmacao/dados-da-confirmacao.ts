export interface DadosDaConfirmacao {
  titulo: string;
  mensagem: string;
  informacaoAdicional?: string;
  /** Não pode ser desfeita: o foco começa em "Cancelar", para que um Enter distraído não confirme. */
  perigosa?: boolean;
}
