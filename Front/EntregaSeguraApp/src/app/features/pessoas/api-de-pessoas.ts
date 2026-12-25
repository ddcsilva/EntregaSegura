import { Observable } from 'rxjs';
import { CadastroDePessoa } from './pessoa.model';
import { ApiDeCadastro } from '@app/core/api/api-de-cadastro';

export abstract class ApiDePessoas<T extends CadastroDePessoa> extends ApiDeCadastro<T> {
  /** Gera uma nova senha provisória e a envia por e-mail. */
  public reenviarAcesso(id: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${id}/reenviar-acesso`, null);
  }
}
