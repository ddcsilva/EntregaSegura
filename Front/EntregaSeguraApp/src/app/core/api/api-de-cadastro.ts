import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from './url-api';

/**
 * Operações comuns a todos os cadastros. As consultas devolvem recursos, que são cancelados quando a tela fecha;
 * por isso devem ser chamadas em um contexto de injeção, como o campo de um componente.
 */
export abstract class ApiDeCadastro<T extends { id: number }> {
  protected readonly http = inject(HttpClient);
  protected readonly url: string;

  protected constructor(recurso: string) {
    this.url = `${URL_API}/${recurso}`;
  }

  public obterTodos(): HttpResourceRef<T[] | undefined> {
    return httpResource<T[]>(() => this.url);
  }

  /** Não consulta nada enquanto o id for nulo, como em um novo registro. */
  public obterPorId(id: () => number | null): HttpResourceRef<T | undefined> {
    return httpResource<T>(() => (id() === null ? undefined : `${this.url}/${id()}`));
  }

  public criar(registro: Partial<T>): Observable<T> {
    return this.http.post<T>(this.url, registro);
  }

  public atualizar(id: number, registro: Partial<T>): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, { ...registro, id });
  }

  public excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
