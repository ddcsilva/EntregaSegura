import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

export interface EnderecoDoCep {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  /** Presente quando o CEP não existe. */
  erro?: boolean | string;
}

@Service()
export class CepService {
  private readonly http = inject(HttpClient);

  private readonly urlBase = 'https://viacep.com.br/ws';

  public buscarPorCep(cep: string): Observable<EnderecoDoCep> {
    return this.http.get<EnderecoDoCep>(`${this.urlBase}/${cep}/json/`);
  }
}
