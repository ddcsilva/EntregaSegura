import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { appConfig } from './app.config';
import { URL_API } from '@app/core/api/url-api';
import { Perfil } from '@app/core/sessao/perfil';
import { criarToken } from '../testes/token';
import { CadastroDeEntrega } from '@app/features/entregas/cadastro-de-entrega';
import { ListaDeEntregas } from '@app/features/entregas/lista-de-entregas';
import { CadastroDeMorador } from '@app/features/moradores/cadastro-de-morador';
import { ListaDeMoradores } from '@app/features/moradores/lista-de-moradores';
import { ListaDeTransportadoras } from '@app/features/transportadoras/lista-de-transportadoras';

const MORADORES = [
  {
    id: 1,
    ramal: 101,
    unidadeId: 5,
    condominioId: 2,
    nomeCondominio: 'Boa Vista',
    descricaoUnidade: 'Unidade 1',
    pessoa: {
      nome: 'Zélia Souza',
      cpf: '52998224725',
      telefone: '11999998888',
      email: 'zelia@exemplo.com.br'
    }
  },
  {
    id: 2,
    ramal: 102,
    unidadeId: 6,
    condominioId: 2,
    nomeCondominio: 'Boa Vista',
    descricaoUnidade: 'Unidade 2',
    pessoa: {
      nome: 'Ângela Lima',
      cpf: '11144477735',
      telefone: '1133334444',
      email: 'angela@exemplo.com.br'
    }
  }
];

const ENTREGA = {
  id: 7,
  descricao: 'Caixa',
  dataRecebimento: '2026-08-05',
  dataRetirada: null,
  status: 'Recebida',
  transportadoraId: 1,
  nomeTransportadora: 'Correios',
  moradorId: 1,
  nomeMorador: 'Zélia Souza',
  emailMorador: 'zelia@exemplo.com.br',
  funcionarioId: 3,
  nomeFuncionario: 'Paulo',
  descricaoUnidade: 'Unidade 1'
};

describe('Telas', () => {
  let api: HttpTestingController;

  function abrir<T>(componente: Type<T>, perfil: Perfil, id: string | null = null): ComponentFixture<T> {
    localStorage.setItem('token', criarToken(perfil));

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } } }
      ]
    });

    api = TestBed.inject(HttpTestingController);

    const tela = TestBed.createComponent(componente);
    tela.detectChanges();
    return tela;
  }

  function responder(caminho: string, corpo: any): void {
    api.expectOne(`${URL_API}/${caminho}`).flush(corpo);
  }

  const linhas = (tela: ComponentFixture<unknown>): string[] => {
    tela.detectChanges();
    return Array.from(tela.nativeElement.querySelectorAll('tr.mat-mdc-row') as NodeListOf<HTMLElement>).map(
      linha => linha.textContent
    );
  };

  afterEach(() => localStorage.clear());

  it('moradores: pesquisa pelo nome, sem exigir acentos, e pelo telefone formatado', () => {
    const tela = abrir(ListaDeMoradores, Perfil.Sindico);
    responder('moradores', MORADORES);
    expect(linhas(tela).length).toBe(2);

    for (const [filtro, nome] of [
      ['angela', 'Ângela Lima'],
      ['(11) 99999-8888', 'Zélia Souza']
    ]) {
      const campo: HTMLInputElement = tela.nativeElement.querySelector('input[type=search]');
      campo.value = filtro;
      campo.dispatchEvent(new Event('input'));

      expect(linhas(tela).length, filtro).toBe(1);
      expect(linhas(tela)[0]).toContain(nome);
    }
  });

  it('moradores: ordena pelo nome', () => {
    const tela = abrir(ListaDeMoradores, Perfil.Sindico);
    responder('moradores', MORADORES);
    tela.detectChanges();

    tela.nativeElement.querySelector('th .mat-sort-header-container').click();

    expect(linhas(tela)[0]).toContain('Ângela Lima');
  });

  it('transportadoras: exibe as que não têm CNPJ nem telefone', () => {
    const tela = abrir(ListaDeTransportadoras, Perfil.Funcionario);
    responder('transportadoras', [{ id: 1, nome: 'Correios', cnpj: null, email: null, telefone: null }]);

    expect(linhas(tela)[0]).toContain('Correios');
  });

  it('entregas: o morador não vê ações nem o botão de criar', () => {
    const tela = abrir(ListaDeEntregas, Perfil.Morador);
    responder('entregas', [ENTREGA]);
    tela.detectChanges();

    expect(tela.componentInstance.colunas).not.toContain('acoes');
    expect(tela.nativeElement.querySelector('.acoes-container')).toBeNull();
    expect(tela.nativeElement.textContent).not.toContain('Nova Entrega');
  });

  it('entregas: a exclusão só aparece enquanto o morador não foi notificado', () => {
    const tela = abrir(ListaDeEntregas, Perfil.Funcionario);
    responder('entregas', [ENTREGA, { ...ENTREGA, id: 8, status: 'Notificada' }]);
    tela.detectChanges();

    expect(tela.nativeElement.querySelectorAll('[aria-label="Excluir"]').length).toBe(1);
    expect(tela.nativeElement.textContent).toContain('Nova Entrega');
  });

  it('entrega: grava a data como veio, sem deslocar o dia', () => {
    const tela = abrir(CadastroDeEntrega, Perfil.Funcionario, '7');
    responder('entregas/7', ENTREGA);
    responder('moradores/resumo', []);
    responder('transportadoras', []);
    tela.detectChanges();

    tela.componentInstance.salvar();

    const requisicao = api.expectOne({
      method: 'PUT',
      url: `${URL_API}/entregas/7`
    });
    expect(requisicao.request.body.id).toBe(7);
    expect(requisicao.request.body.dataRecebimento).toBe('2026-08-05');
  });

  it('entrega retirada: fica somente para leitura', () => {
    const tela = abrir(CadastroDeEntrega, Perfil.Funcionario, '7');
    responder('entregas/7', {
      ...ENTREGA,
      status: 'Retirada',
      dataRetirada: '2026-08-06T13:00:00Z'
    });
    tela.detectChanges();

    expect(tela.componentInstance.formulario.disabled).toBe(true);
    expect(tela.nativeElement.querySelector('button[type="submit"]')).toBeNull();
  });

  describe('morador', () => {
    function abrirEdicao(): ComponentFixture<CadastroDeMorador> {
      const tela = abrir(CadastroDeMorador, Perfil.Administrador, '1');
      responder('moradores/1', MORADORES[0]);
      responder('unidades/por-condominio/2', []);
      return tela;
    }

    it('carrega a unidade junto com o condomínio', () => {
      expect(abrirEdicao().componentInstance.formulario.value.unidadeId).toBe(5);
    });

    it('trocar o condomínio exige escolher outra unidade', () => {
      const { formulario } = abrirEdicao().componentInstance;
      formulario.patchValue({ condominioId: 3 });

      expect(formulario.value.unidadeId).toBe('');
      expect(formulario.invalid).toBe(true);
      responder('unidades/por-condominio/3', []);
    });

    it('limpar uma edição volta aos dados salvos', () => {
      const { componentInstance: componente } = abrirEdicao();
      componente.formulario.patchValue({
        ramal: 999,
        pessoa: { nome: 'Outro nome' }
      });
      componente.limpar();

      expect(componente.formulario.value.ramal).toBe(101);
      expect(componente.formulario.value.pessoa.nome).toBe('Zélia Souza');
      expect(componente.formulario.value.unidadeId).toBe(5);
      expect(componente.id).toBe(1);
    });

    it('salvar com dados inválidos aponta os campos e não chama a API', () => {
      const { componentInstance: componente } = abrir(CadastroDeMorador, Perfil.Administrador, 'novo');
      componente.salvar();

      expect(componente.formulario.get('pessoa.nome')?.touched).toBe(true);
      expect(componente.salvando).toBe(false);
      api.expectNone({ method: 'POST', url: `${URL_API}/moradores` });
    });
  });
});
