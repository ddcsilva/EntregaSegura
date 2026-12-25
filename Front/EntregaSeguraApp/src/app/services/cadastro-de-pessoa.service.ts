import { Observable } from 'rxjs';
import { CadastroDePessoa } from '@app/models/pessoa.model';
import { CrudService } from './crud.service';

export abstract class CadastroDePessoaService<T extends CadastroDePessoa> extends CrudService<T> {
  /** Gera uma nova senha provisória e a envia por e-mail. */
  public reenviarAcesso(id: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${id}/reenviar-acesso`, null);
  }
}
