import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Aviso } from '../components/aviso/aviso.component';
import { MensagensService } from './mensagens.service';

describe('MensagensService', () => {
  const abrir = vi.fn();
  let mensagens: MensagensService;

  beforeEach(() => {
    abrir.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: MatSnackBar, useValue: { openFromComponent: abrir } }] });
    mensagens = TestBed.inject(MensagensService);
  });

  const exibidas = () => (abrir.mock.lastCall?.[1].data as Aviso).mensagens;

  it('mostra cada erro da API inteiro, mesmo que tenha vírgula', () => {
    mensagens.erro(
      new HttpErrorResponse({
        status: 400,
        error: {
          success: false,
          errors: ['Nome curto, tente outro.', 'CPF inválido.']
        }
      })
    );
    expect(exibidas()).toEqual(['Nome curto, tente outro.', 'CPF inválido.']);
  });

  it('avisa quando a API está fora do ar', () => {
    mensagens.erro(new HttpErrorResponse({ status: 0 }));
    expect(exibidas()[0]).toContain('indisponível');
  });

  it('usa uma mensagem genérica quando a resposta não é da API', () => {
    mensagens.erro(new HttpErrorResponse({ status: 502, error: '<html>Bad gateway</html>' }));
    expect(exibidas()).toEqual(['Não foi possível concluir a operação. Tente novamente.']);
  });
});
