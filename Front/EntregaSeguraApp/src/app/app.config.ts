import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideRouter } from '@angular/router';
import { provideEnvironmentNgxMask } from 'ngx-mask';
import { routes } from './app.routes';
import { carregamentoInterceptor } from './helpers/interceptors/carregamento.interceptor';
import { tokenInterceptor } from './helpers/interceptors/token.interceptor';
import { DataBrasileiraAdapter } from './shared/config/data-brasileira.adapter';
import { obterPaginatorIntlPortugues } from './shared/config/obter-paginator-intl-portugues';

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
    { provide: MatPaginatorIntl, useFactory: obterPaginatorIntlPortugues }
  ]
};
