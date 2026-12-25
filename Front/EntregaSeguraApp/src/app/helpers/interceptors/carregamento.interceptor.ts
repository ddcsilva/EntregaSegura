import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Observable, finalize } from 'rxjs';
import { CarregamentoService } from '@app/shared/services/carregamento.service';

@Injectable()
export class CarregamentoInterceptor implements HttpInterceptor {
  constructor(private readonly carregamento: CarregamentoService) { }

  intercept(requisicao: HttpRequest<unknown>, proximo: HttpHandler): Observable<HttpEvent<unknown>> {
    this.carregamento.iniciar();
    return proximo.handle(requisicao).pipe(finalize(() => this.carregamento.concluir()));
  }
}
