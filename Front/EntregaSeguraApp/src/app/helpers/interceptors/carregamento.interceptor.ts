import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { CarregamentoService } from '@app/shared/services/carregamento.service';

export const carregamentoInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const carregamento = inject(CarregamentoService);

  carregamento.iniciar();
  return proximo(requisicao).pipe(finalize(() => carregamento.concluir()));
};
