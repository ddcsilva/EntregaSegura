import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { carregamentoInterceptor } from '@app/core/carregamento/carregamento.interceptor';
import { tokenInterceptor } from '@app/core/sessao/token.interceptor';
import { TituloDaAba } from '@app/core/titulo-da-aba';
import { routes } from './app.routes';

registerLocaleData(ptBr);

/** Só o que a aplicação inteira usa. O que é de um componente fica nele, para não pesar na tela de login. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Com "computed", recusar o "voltar" do navegador não perde a posição no histórico
    provideRouter(routes, withComponentInputBinding(), withRouterConfig({ canceledNavigationResolution: 'computed' })),
    provideHttpClient(withInterceptors([carregamentoInterceptor, tokenInterceptor])),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: TitleStrategy, useClass: TituloDaAba }
  ]
};
