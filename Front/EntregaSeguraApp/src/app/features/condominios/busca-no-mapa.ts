import { Component, input, output, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { URL_API } from '@app/core/api/url-api';

interface EnderecoMorador {
  id: number;
  nome: string;
  bloco: number;
  andar: number;
  numero: number;
  unidade: number;
}

@Component({
  selector: 'app-busca-no-mapa',
  imports: [MatButton, MatIcon],
  templateUrl: './busca-no-mapa.html',
  styleUrl: './busca-no-mapa.scss'
})
export class BuscaNoMapa {
  readonly condominio = input.required<number>();
  readonly selecionar = output<EnderecoMorador>();
  protected readonly nome = signal('');
  protected readonly resultados = httpResource<EnderecoMorador[]>(() => {
    const termo = this.nome().trim();
    return termo.length < 2
      ? undefined
      : { url: URL_API + '/condominios/' + this.condominio() + '/mapa/moradores', params: { nome: termo } };
  });
}
