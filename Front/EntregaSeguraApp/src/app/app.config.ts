import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection
} from '@angular/core';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideRouter } from '@angular/router';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { routes } from './app.routes';
import { carregamentoInterceptor } from '@app/core/carregamento/carregamento.interceptor';
import { tokenInterceptor } from '@app/core/sessao/token.interceptor';
import { DataBrasileiraAdapter } from '@app/shared/datas/data-brasileira-adapter';
import { criarPaginadorEmPortugues } from '@app/shared/tabela/paginador-em-portugues';

registerLocaleData(ptBr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([carregamentoInterceptor, tokenInterceptor])),
    provideEnvironmentNgxMask(),
    provideNativeDateAdapter(),
    { provide: DateAdapter, useClass: DataBrasileiraAdapter },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: MatPaginatorIntl, useFactory: criarPaginadorEmPortugues }
  ]
};
