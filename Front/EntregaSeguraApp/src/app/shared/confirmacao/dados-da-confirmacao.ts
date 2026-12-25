export interface DadosDaConfirmacao {
  /** A pergunta, como "Excluir a transportadora Correios?". */
  titulo: string;
  mensagem: string;
  /** O que o botão faz, como "Excluir". */
  acao: string;
  /** Não pode ser desfeita: o foco começa em "Cancelar", para que um Enter distraído não confirme. */
  perigosa?: boolean;
}
