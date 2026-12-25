import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from '@app/core/url-api';

/** Operações comuns a todos os cadastros. */
export abstract class CrudService<T extends { id: number }> {
  protected readonly http = inject(HttpClient);
  protected readonly url: string;

  protected constructor(recurso: string) {
    this.url = `${URL_API}/${recurso}`;
  }

  public obterTodos(): Observable<T[]> {
    return this.http.get<T[]>(this.url);
  }

  public obterPorId(id: number): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  public criar(registro: Partial<T>): Observable<T> {
    return this.http.post<T>(this.url, registro);
  }

  public atualizar(id: number, registro: Partial<T>): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, registro);
  }

  public excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
