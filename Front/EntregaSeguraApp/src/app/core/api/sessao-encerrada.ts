/** Substitui o erro 401 depois de avisar a pessoa, para que cada tela não avise de novo. */
export class SessaoEncerrada extends Error {
  constructor() {
    super('A sessão foi encerrada.');
  }
}
