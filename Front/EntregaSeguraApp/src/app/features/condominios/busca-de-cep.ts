import { inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, Subject, switchMap } from 'rxjs';
import { Avisos } from '@app/core/avisos/avisos';
import { CepApi, EnderecoDoCep } from './cep-api';

export interface BuscaDeCep {
  /** Só busca um CEP diferente do último, para não desfazer ajustes feitos no endereço. */
  buscarSeMudou(cep: string): void;
  buscar(cep: string): void;
  /** Informa o CEP de um endereço já preenchido, que não precisa ser buscado. */
  considerarBuscado(cep: string): void;
}

/** Chame em um contexto de injeção. A busca é cancelada quando a tela fecha ou quando outro CEP é informado. */
export function criarBuscaDeCep(aoEncontrar: (endereco: EnderecoDoCep) => void): BuscaDeCep {
  const cepApi = inject(CepApi);
  const avisos = inject(Avisos);
  const pedidos = new Subject<string>();
  let ultimo = '';
  let emAndamento = '';

  pedidos
    .pipe(
      switchMap(cep => {
        ultimo = emAndamento = cep;

        return cepApi.buscarPorCep(cep).pipe(
          catchError(() => {
            avisos.erro('Não foi possível buscar o CEP. Preencha o endereço manualmente.');
            return EMPTY;
          }),
          finalize(() => (emAndamento = ''))
        );
      }),
      takeUntilDestroyed()
    )
    .subscribe(endereco => (endereco.erro ? avisos.erro('CEP não encontrado!') : aoEncontrar(endereco)));

  const buscar = (cep: string) => {
    // Sair do campo e apertar "Buscar CEP" em seguida é um pedido só
    if (cep !== emAndamento) pedidos.next(cep);
  };

  return {
    buscar,
    buscarSeMudou: cep => cep !== ultimo && buscar(cep),
    considerarBuscado: cep => (ultimo = cep)
  };
}
