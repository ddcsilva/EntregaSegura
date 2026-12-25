import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { MensagensService } from './mensagens.service';

describe('MensagensService', () => {
  let toastr: jasmine.SpyObj<ToastrService>;
  let mensagens: MensagensService;

  beforeEach(() => {
    toastr = jasmine.createSpyObj<ToastrService>('ToastrService', ['error']);
    mensagens = new MensagensService(toastr);
  });

  const exibidas = () => toastr.error.calls.allArgs().map(([mensagem]) => mensagem);

  it('mostra cada erro da API inteiro, mesmo que tenha vírgula', () => {
    mensagens.erro(new HttpErrorResponse({ status: 400, error: { success: false, errors: ['Nome curto, tente outro.', 'CPF inválido.'] } }));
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
