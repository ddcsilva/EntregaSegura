import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatIconRegistry } from '@angular/material/icon';
import { provideRouter, TitleStrategy, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { carregamentoInterceptor } from '@app/core/carregamento/carregamento.interceptor';
import { tokenInterceptor } from '@app/core/sessao/token.interceptor';
import { Tema } from '@app/core/tema/tema';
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
    { provide: TitleStrategy, useClass: TituloDaAba },
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } },
    provideAppInitializer(() => {
      inject(MatIconRegistry).setDefaultFontSetClass('material-icons-outlined');
      // Inicializa o tema salvo antes da primeira renderização
      inject(Tema);
    })
  ]
};
