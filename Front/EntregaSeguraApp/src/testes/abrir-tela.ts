import { MediaMatcher } from '@angular/cdk/layout';
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import ptBr from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, Router, Routes, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { URL_API } from '@app/core/api/url-api';
import { Perfil } from '@app/core/sessao/perfil';
import { tokenInterceptor } from '@app/core/sessao/token.interceptor';
import { criarToken } from './token';

registerLocaleData(ptBr);

class JanelaLarga extends EventTarget {
  public readonly matches = false;
  public addListener(): void {
    // A largura não muda durante o teste
  }
  public removeListener(): void {
    // Nada foi registrado
  }
}

/** Uma tela aberta pelo endereço, com as rotas de verdade e a API simulada. */
export class TelaDeTeste {
  public readonly api = TestBed.inject(HttpTestingController);
  private readonly router = TestBed.inject(Router);

  constructor(public readonly harness: RouterTestingHarness) {}

  public get endereco(): string {
    return this.router.url;
  }

  public get texto(): string {
    return this.elemento.textContent ?? '';
  }

  public get elemento(): HTMLElement {
    return this.harness.fixture.nativeElement;
  }

  /** O que fica por cima da tela: avisos e perguntas. */
  public get sobreposicao(): HTMLElement {
    return document.querySelector<HTMLElement>('.cdk-overlay-container') ?? document.createElement('div');
  }

  /** Dá tempo para as respostas, os efeitos e a navegação terminarem. */
  public async atualizar(): Promise<void> {
    for (let i = 0; i < 3; i++) {
      await new Promise(resolve => setTimeout(resolve));
      this.harness.detectChanges();
    }
  }

  public async responder(caminho: string, corpo: object, status = 200, metodo = 'GET'): Promise<void> {
    this.api
      .expectOne({ method: metodo, url: `${URL_API}/${caminho}` })
      .flush(corpo, { status, statusText: String(status) });
    await this.atualizar();
  }

  public async navegar(endereco: string): Promise<void> {
    // Sem esperar: a navegação pode ficar parada em uma pergunta
    void this.router.navigateByUrl(endereco);
    await this.atualizar();
  }

  public linhas(): string[] {
    return Array.from(this.elemento.querySelectorAll('tr[mat-row]'), linha => linha.textContent ?? '');
  }

  public botao(nome: string, onde = this.elemento): HTMLButtonElement {
    const botoes = Array.from(onde.querySelectorAll<HTMLButtonElement>('button, a'));
    const botao = botoes.find(b => b.getAttribute('aria-label') === nome || b.textContent?.trim().endsWith(nome));
    if (!botao) throw new Error(`Não há um botão "${nome}".`);
    return botao;
  }

  public async clicar(nome: string, onde?: HTMLElement): Promise<void> {
    this.botao(nome, onde).click();
    await this.atualizar();
  }

  /** Opções do "Mais ações" de uma linha. O menu fica aberto, para clicar em uma delas. */
  public async abrirMaisAcoes(linha = 0): Promise<string[]> {
    const botoes = this.elemento.querySelectorAll<HTMLElement>('tr[mat-row] [aria-label="Mais ações"]');
    botoes[linha].click();
    await this.atualizar();
    const itens = this.sobreposicao.querySelectorAll('[role=menuitem]');
    return Array.from(itens, item => item.querySelector('.mat-mdc-menu-item-text')?.textContent?.trim() ?? '');
  }

  public campo(rotulo: string): HTMLInputElement {
    const campos = Array.from(this.elemento.querySelectorAll('mat-form-field'));
    const campo = campos.find(
      c => (c.querySelector('mat-label') ?? c.previousElementSibling)?.textContent?.trim() === rotulo
    );
    if (!campo) throw new Error(`Não há um campo "${rotulo}".`);
    return campo.querySelector('input')!;
  }

  public async digitar(campo: HTMLInputElement, valor: string): Promise<void> {
    campo.focus();
    campo.value = valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    campo.blur();
    await this.atualizar();
  }

  public async preencher(valores: Record<string, string>): Promise<void> {
    for (const [rotulo, valor] of Object.entries(valores)) await this.digitar(this.campo(rotulo), valor);
  }

  public async pesquisar(texto: string): Promise<void> {
    await this.digitar(this.elemento.querySelector<HTMLInputElement>('input[type=search]')!, texto);
  }
}

/** @param perfil Nulo para quem não entrou no sistema. */
export async function abrirTela(
  endereco: string,
  rotas: Routes,
  perfil: Perfil | null = Perfil.Administrador
): Promise<TelaDeTeste> {
  localStorage.clear();
  if (perfil) localStorage.setItem('token', criarToken(perfil));

  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([tokenInterceptor])),
      provideHttpClientTesting(),
      provideRouter(rotas, withComponentInputBinding()),
      // Uma janela larga, para o resultado não depender do tamanho da que roda os testes
      { provide: MediaMatcher, useValue: { matchMedia: () => new JanelaLarga() } },
      { provide: LOCALE_ID, useValue: 'pt-BR' },
      { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }
    ]
  });

  const tela = new TelaDeTeste(await RouterTestingHarness.create(endereco));
  await tela.atualizar();
  return tela;
}
