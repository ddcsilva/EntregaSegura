import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface EnderecoDoCep {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  /** Presente quando o CEP não existe. */
  erro?: boolean | string;
}

@Injectable({ providedIn: 'root' })
export class CepService {
  private readonly urlBase = 'https://viacep.com.br/ws';

  constructor(private readonly http: HttpClient) { }

  public buscarPorCep(cep: string): Observable<EnderecoDoCep> {
    return this.http.get<EnderecoDoCep>(`${this.urlBase}/${cep}/json/`);
  }
}
